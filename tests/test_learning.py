import http.cookiejar, json, os, sys, tempfile, threading, unittest
from pathlib import Path
from urllib import request, error
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
from unittest.mock import patch
from urllib.parse import quote

import pymupdf
import server
from course_photos import RECOVERY

class LearningTest(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.tmp=tempfile.TemporaryDirectory();cls.previous=server.DATA;server.DATA=Path(cls.tmp.name)
  cls.plant=dict(id='a',de='Löwenzahn',latin='Taraxacum officinale',aliases=[],image='/images/a.png',source=dict(doc='d',title='Band.pdf',page=3),excerpts=[])
  (server.DATA/'catalog.json').write_text(json.dumps(dict(plants=[cls.plant,dict(cls.plant,id='b',de='Melisse',latin='Melissa officinalis')],documents=[],pages=[])))
  cls.http=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
  threading.Thread(target=cls.http.serve_forever,daemon=True).start();cls.base='http://127.0.0.1:'+str(cls.http.server_port)
 @classmethod
 def tearDownClass(cls):cls.http.shutdown();cls.http.server_close();server.DATA=cls.previous;cls.tmp.cleanup()
 def setUp(self):
  self.client=request.build_opener(request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
  self.boot=self.call('/api/bootstrap')
 def call(self,path,body=None,csrf=True):
  headers={'Content-Type':'application/json'}
  if body is not None and csrf:headers['X-CSRF-Token']=self.boot['csrf']
  with self.client.open(request.Request(self.base+path,data=json.dumps(body).encode() if body is not None else None,headers=headers)) as r:return json.load(r)
 def test_challenge_answer_and_no_reuse(self):
  c=self.call('/api/challenge');p=next(x for x in json.loads((server.DATA/'catalog.json').read_text())['plants'] if x['image']==c['image'])
  # Both fixture plants share an image, determine answer from session's challenge.
  s=next(v for v in server.SESSIONS.values() if v['csrf']==self.boot['csrf']);ident,_=s['challenges'][c['challenge']]
  p=next(x for x in json.loads((server.DATA/'catalog.json').read_text())['plants'] if x['id']==ident)
  answer={'challenge':c['challenge'],'mode':'latin','answer':'  '+p['latin'].upper()+'  '}
  self.assertTrue(self.call('/api/answer',answer)['correct'])
  with self.assertRaises(error.HTTPError) as ctx:self.call('/api/answer',answer)
  self.assertEqual(ctx.exception.code,409);ctx.exception.close()
 def test_description_requires_matching_article_heading(self):
  from plant_descriptions import plant_descriptions
  plants=[dict(id='oak',latin='Quercus robur'),dict(id='privet',latin='Ligustrum vulgare')]
  title='Köhlers Medizinal Buch V_1.pdf'
  pages=[
   dict(doc='atlas',title=title,page=1,text='Quercus robur L.\nBeschreibung.\nDie Blätter sind rundlich gelappt und tragen einen kurzen Stiel. Der Baum bildet Eicheln.\nAnwendung.\nLigustrum vulgare wird nur erwähnt.'),
   dict(doc='course',title='Botanik.pdf',page=2,text='Quercus robur und Ligustrum vulgare stehen in dieser Aufzählung.'),
  ]
  descriptions,refs=plant_descriptions(dict(plants=plants,pages=pages))
  self.assertEqual(len(descriptions['oak']),1)
  self.assertNotIn('Anwendung',descriptions['oak'][0]['text'])
  self.assertNotIn('privet',descriptions)
  self.assertEqual(list(refs['privet'].values())[0]['page'],2)
 def test_supplementary_profiles_keep_species_and_page_boundaries(self):
  from supplementary_profiles import supplementary_profiles
  title='08_1_Wildbeeren.pdf'
  blueberry=dict(id='blueberry',latin='Vaccinium myrtillus')
  currant=dict(id='currant',latin='Ribes rubrum')
  pages=[
   dict(doc='berries',title=title,page=24,text='24\nHeidelbeere\nVaccinium myrtillus\nFamilie: Ericaceae\nBestimmungsmerkmale\nFein gesägte Blätter\nVorkommen & Verbreitung\nSaure Wälder'),
   dict(doc='berries',title=title,page=25,text='25\nVerarbeitung & Verwendung\nKonfitüre\nGesundheit & Forschung\nUngeprüfte Wirkaussage'),
   dict(doc='berries',title=title,page=26,text='26\nJohannisbeere\nRibes rubrum\nFamilie: Grossulariaceae\nInhaltsstoffe\nVitamin C'),
  ]
  result=supplementary_profiles(dict(plants=[blueberry,currant],pages=pages))
  self.assertEqual(result['blueberry']['habitat'][0]['text'],'Saure Wälder')
  self.assertEqual(result['blueberry']['parts'][0]['source']['page'],25)
  self.assertEqual(result['blueberry']['parts'][0]['text'],'Konfitüre')
  self.assertNotIn('contents',result['blueberry'])
  self.assertEqual(result['currant']['contents'][0]['text'],'Vitamin C')
 def test_school_scope_includes_every_section_without_per_card_pdf_references(self):
  from school_curriculum import SCHOOL, SCHOOL_UPLOAD_ID, apply_curriculum
  yew=dict(id='eibe-vorhanden',latin='Taxus baccata',de='Eibe',sections=['Bäume'])
  data=dict(plants=[yew],documents=[dict(id=SCHOOL_UPLOAD_ID,title='Umbenannte Schulliste.pdf')])
  apply_curriculum(data,set())
  self.assertEqual(len(data['plants']),208)
  self.assertEqual(sum(plant['school_listed'] for plant in data['plants']),len(SCHOOL))
  self.assertEqual(yew['id'],'eibe-vorhanden')
  self.assertEqual(set(yew['sections']),{'Bäume','Giftpflanzen'})
  self.assertFalse(data['school_audit']['missingSchool'])
 def test_choice_options_do_not_expose_card_ids(self):
  task=self.call('/api/challenge?id=a')
  options={option['label']:option['id'] for option in task['options']}
  self.assertNotIn('a',options.values())
  answer=self.call('/api/answer',{'challenge':task['challenge'],'mode':'choice','answer':options['Taraxacum officinale']})
  self.assertTrue(answer['correct'])
 def test_explicit_question_exits_quiz_mode(self):
  page=dict(title='01_Einstiegsmodul_Modulskript.pdf',doc='intro',page=5,text='Licht liefert Energie für die Fotosynthese.')
  with patch.object(server,'catalog',return_value={'pages':[page]}),patch.object(server,'hermes_chat',return_value='Antwort [1]') as tutor:
   self.call('/api/chat',{'message':'Frage mich zu den Grundlagen ab.','action':'quiz'})
   reply=self.call('/api/chat',{'message':'Erkläre die Fotosynthese.','action':'ask'})
   self.assertFalse(reply['quiz'])
   self.assertFalse(tutor.call_args.args[4])
 def test_latin_options_and_separate_name_parts(self):
  for mode,answer in [('genus','Taraxacum'),('species','officinale')]:
   task=self.call('/api/challenge?id=a')
   self.assertEqual({option['label'] for option in task['options']},{'Taraxacum officinale','Melissa officinalis'})
   self.assertTrue(self.call('/api/answer',{'challenge':task['challenge'],'mode':mode,'answer':answer})['correct'])
 def test_name_review_applies_only_after_confirmation_and_can_be_reset(self):
  proposal={'latin':'Leontodon autumnalis','de':'Herbst-Milchkraut','reason':'', 'url':'https://www.infoflora.ch/'}
  server.NAME_PROPOSALS['a']=proposal
  self.addCleanup(server.NAME_PROPOSALS.pop,'a',None)
  self.addCleanup((server.DATA/'name-decisions.json').unlink,missing_ok=True)
  self.assertEqual(self.call('/api/card?id=a')['latin'],'Taraxacum officinale')
  self.assertIsNone(self.call('/api/name-review')[0]['decision'])
  self.call('/api/name-review',{'id':'a','choice':'accept'})
  self.assertEqual(self.call('/api/card?id=a')['latin'],proposal['latin'])
  task=self.call('/api/challenge?id=a')
  self.assertIn(proposal['latin'],[item['label'] for item in task['options']])
  self.assertTrue(self.call('/api/answer',{'challenge':task['challenge'],'mode':'latin','answer':proposal['latin']})['correct'])
  self.call('/api/name-review',{'id':'a','choice':'reset'})
  self.assertEqual(self.call('/api/card?id=a')['latin'],'Taraxacum officinale')
 def test_image_review_saves_note_and_rejects_outdated_picture(self):
  self.addCleanup((server.DATA/'image-decisions.json').unlink,missing_ok=True)
  body=dict(id='a',image='/images/a.png',choice='replace',note='Die ganze Pflanze')
  self.assertEqual(self.call('/api/image-review',body)['review']['note'],body['note'])
  card=next(p for p in self.call('/api/deck') if p['id']=='a')
  self.assertEqual(card['image_review']['choice'],'replace')
  with self.assertRaises(error.HTTPError) as ctx:
   self.call('/api/image-review',dict(body,image='/images/old.png',choice='accept'))
  self.assertEqual(ctx.exception.code,409)
  ctx.exception.close()
  self.assertIsNone(self.call('/api/image-review',dict(body,choice='reset'))['review'])
 def test_wrong_latin_rejected(self):
  c=self.call('/api/challenge');self.assertFalse(self.call('/api/answer',{'challenge':c['challenge'],'mode':'latin','answer':'unknown'})['correct'])
 def test_csrf_required(self):
  with self.assertRaises(error.HTTPError) as ctx:self.call('/api/chat',{'message':'Hallo'},False)
  self.assertEqual(ctx.exception.code,403);ctx.exception.close()
 def test_other_session_cannot_answer(self):
  c=self.call('/api/challenge');self.setUp()
  with self.assertRaises(error.HTTPError) as ctx:self.call('/api/answer',{'challenge':c['challenge'],'mode':'choice','answer':'a'})
  self.assertEqual(ctx.exception.code,409);ctx.exception.close()
 def test_bootstrap_hides_names(self):
  self.assertNotIn('de',self.boot['plants'][0]);self.assertNotIn('latin',self.boot['plants'][0])
 def test_traversal(self):
  with self.assertRaises(error.HTTPError) as ctx:self.call('/images/../../app/server.py')
  self.assertEqual(ctx.exception.code,404);ctx.exception.close()
 def test_retrieval_excludes_historical_medicine(self):
  pages=[dict(title='Skript.pdf',text='Kreuzgegenständige Blätter',doc='s',page=1),dict(title='Köhlers Medizinal Buch V_1.pdf',text='Blätter '*20,doc='k',page=1)]
  self.assertEqual([p['doc'] for p in server.retrieve('Blätter',pages)],['s'])
 def test_local_sources_favour_specific_terms_and_skip_historical_books(self):
  specific=dict(title='Botanik.pdf',text='Kreuzgegenständige Blätter',doc='a',page=1)
  generic=[dict(title=f'Kurs {i}.pdf',text='Blätter '*6,doc=str(i),page=1) for i in range(10)]
  historical=dict(title='Köhlers Medizinal Buch.pdf',text='Kreuzgegenständig '*10,doc='k',page=1)
  pages=[*generic,historical,specific]
  self.assertEqual(server.local_sources('Was bedeutet kreuzgegenständig bei Blättern?',pages)[0],specific)
  self.assertEqual(server.local_sources('Quantenverschränkung',pages),[])
 def test_managed_pdf_upload_rename_and_delete(self):
  with pymupdf.open() as pdf:
   pdf.new_page().insert_text((40, 40), 'Die Narbe nimmt Pollen auf.')
   payload=pdf.tobytes()
  headers={'Content-Type':'application/pdf','X-Filename':quote('Blüte.pdf'),
           'X-CSRF-Token':self.boot['csrf']}
  upload=request.Request(self.base+'/api/documents/upload',data=payload,headers=headers)
  with patch.dict(os.environ,{'WILDKRAEUTER_LIBRARY_UPLOAD':'1'}):
   with self.client.open(upload) as response:
    self.assertEqual(response.status,201)
    document=json.load(response)
   ident=document['id']
   self.addCleanup(server.shutil.rmtree,server.DATA/'managed-documents',ignore_errors=True)
   self.assertEqual(self.call('/api/bootstrap')['documents'],[document])
   self.assertIn('nimmt Pollen',server.catalog()['pages'][0]['text'])
   with self.assertRaises(error.HTTPError) as ctx:self.client.open(upload)
   self.assertEqual(ctx.exception.code,409);ctx.exception.close()
   pdf_url=self.base+f'/documents/{ident}.pdf'
   with self.client.open(pdf_url) as response:
    self.assertEqual(response.headers.get_content_type(),'application/pdf')
    self.assertEqual(response.headers['Content-Disposition'],'inline')
    self.assertEqual(response.read(),payload)
   with self.client.open(request.Request(pdf_url,method='HEAD')) as response:
    self.assertEqual(int(response.headers['Content-Length']),len(payload))
    self.assertEqual(response.read(),b'')
   with self.client.open(request.Request(pdf_url,headers={'Range':'bytes=0-4'})) as response:
    self.assertEqual(response.status,206)
    self.assertEqual(response.headers['Content-Range'],f'bytes 0-4/{len(payload)}')
    self.assertEqual(response.read(),b'%PDF-')
   self.call('/api/documents/rename',{'id':ident,'title':'Bestäubung'})
   self.assertEqual(server.catalog()['pages'][0]['title'],'Bestäubung.pdf')
   self.call('/api/documents/delete',{'id':ident})
   self.assertEqual(self.call('/api/bootstrap')['documents'],[])
   self.assertEqual(server.catalog()['pages'],[])
   with self.assertRaises(error.HTTPError) as ctx:self.client.open(self.base+f'/documents/{ident}.pdf')
   self.assertEqual(ctx.exception.code,404);ctx.exception.close()
 def test_managed_course_upload_refreshes_profiles_and_plates(self):
  def upload(title, payload):
   headers={'Content-Type':'application/pdf','X-Filename':quote(title),
            'X-CSRF-Token':self.boot['csrf']}
   with self.client.open(request.Request(self.base+'/api/documents/upload',data=payload,headers=headers)) as response:
    return json.load(response)['id']

  with pymupdf.open() as pdf:
   for _ in range(2):pdf.new_page()
   pdf.new_page().insert_text((40,40),'1. Löwenzahn, Taraxacum officinale\nVorkommen: Wiesen')
   script=pdf.tobytes()
  with pymupdf.open() as pdf:
   for _ in range(243):pdf.new_page(width=120,height=160)
   atlas=pdf.tobytes()

  self.addCleanup(server.shutil.rmtree,server.DATA/'managed-documents',ignore_errors=True)
  self.addCleanup(server.shutil.rmtree,server.DATA/'managed-course',ignore_errors=True)
  with patch.dict(os.environ,{'WILDKRAEUTER_LIBRARY_UPLOAD':'1'}):
   script_id=upload('01-15_Wildkra\u0308uterskript.pdf',script)
   atlas_id=upload('Köhlers Medizinal Buch V_1.pdf',atlas)
   self.assertEqual(self.call('/api/bootstrap')['profileCount'],1)
   profile,=self.call('/api/herb-profiles')
   self.assertEqual(profile['plant_ids'],['a'])
   self.assertEqual(profile['source']['doc'],script_id)
   plate=self.call('/api/card?id=a')['study_plate']
   self.assertEqual(plate['source']['doc'],atlas_id)
   self.assertEqual(plate['source']['page'],243)
   with self.client.open(self.base+plate['image']) as response:
    self.assertEqual(response.headers.get_content_type(),'image/jpeg')
   self.call('/api/documents/rename',{'id':script_id,'title':'Unterlage.pdf'})
   self.assertEqual(self.call('/api/bootstrap')['profileCount'],0)
   self.call('/api/documents/delete',{'id':atlas_id})
   self.assertEqual(self.call('/api/deck')[0]['study_plate']['source'],self.plant['source'])
   with self.assertRaises(error.HTTPError) as ctx:self.client.open(self.base+plate['image'])
   self.assertEqual(ctx.exception.code,404);ctx.exception.close()

 def test_recovers_managed_course_photo_and_missing_card(self):
  with pymupdf.open() as pdf:
   for _ in range(2):pdf.new_page()
   pdf.new_page().insert_text((40,40),'3. Wiesenschaumkraut, Cardamine pratensis')
   script=pdf.tobytes()
  pixmap=pymupdf.Pixmap(pymupdf.csRGB,pymupdf.IRect(0,0,2,2),False)
  pixmap.clear_with(255)
  photo_bytes=pixmap.tobytes('png')

  def upload(path, filename, payload):
   headers={'X-Filename':quote(filename),'X-CSRF-Token':self.boot['csrf']}
   with self.client.open(request.Request(self.base+path,data=payload,headers=headers)) as response:
    return json.load(response)

  self.addCleanup(server.shutil.rmtree,server.DATA/'managed-documents',ignore_errors=True)
  self.addCleanup(server.shutil.rmtree,server.DATA/'managed-course',ignore_errors=True)
  with patch.dict(os.environ,{'WILDKRAEUTER_LIBRARY_UPLOAD':'1'}):
   upload('/api/documents/upload','01-15_Wildkräuterskript.pdf',script)
   managed=upload('/api/images/upload','Umbenannt.png',photo_bytes)
   original=RECOVERY['Cardamine pratensis']
   fixture=dict(original,upload=managed['id'],photo=dict(original['photo'],image='/images/original.png'))
   with patch.dict(RECOVERY,{'Cardamine pratensis':fixture}):
    boot=self.call('/api/bootstrap')
    card=next(plant for plant in boot['plants'] if plant['id']=='cardamine-pratensis')
    self.assertTrue(card['has_photo'])
    self.assertTrue(card['script_course'])
    self.assertEqual(card['recognition_image'],managed['image'])
    profile,=self.call('/api/herb-profiles')
    self.assertEqual(profile['plant_ids'],['cardamine-pratensis'])
    detail=self.call('/api/card?id=cardamine-pratensis')
    self.assertEqual(detail['photo']['credit'],original['photo']['credit'])
    self.assertEqual(detail['photo']['license_url'],original['photo']['license_url'])
    with self.client.open(self.base+card['image']) as response:
     self.assertEqual(response.read(),photo_bytes)
    self.call('/api/images/delete',{'id':managed['id']})
    self.assertNotIn('photo',self.call('/api/card?id=cardamine-pratensis'))

 def test_recovers_photo_for_card_added_from_school_list(self):
  with pymupdf.open() as pdf:
   pdf.new_page()
   plant_list=pdf.tobytes()
  pixmap=pymupdf.Pixmap(pymupdf.csRGB,pymupdf.IRect(0,0,3,3),False)
  pixmap.clear_with(200)
  photo_bytes=pixmap.tobytes('png')

  def upload(path, filename, payload):
   headers={'X-Filename':quote(filename),'X-CSRF-Token':self.boot['csrf']}
   with self.client.open(request.Request(self.base+path,data=payload,headers=headers)) as response:
    return json.load(response)

  self.addCleanup(server.shutil.rmtree,server.DATA/'managed-documents',ignore_errors=True)
  with patch.dict(os.environ,{'WILDKRAEUTER_LIBRARY_UPLOAD':'1'}):
   # The plant list adds cards that are not in catalog.json, e.g. Abies alba.
   upload('/api/documents/upload','Pflanzenliste.pdf',plant_list)
   managed=upload('/api/images/upload','foto-tanne.png',photo_bytes)
   original=RECOVERY['Abies alba']
   fixture=dict(original,upload=managed['id'],photo=dict(original['photo'],image='/images/original.png'))
   with patch.dict(RECOVERY,{'Abies alba':fixture}):
    boot=self.call('/api/bootstrap')
    card=next(plant for plant in boot['plants'] if plant['id']=='abies-alba')
    self.assertTrue(card['has_photo'])
    self.assertEqual(card['image'],managed['image'])

 def test_managed_image_upload_preview_and_delete(self):
  pixmap=pymupdf.Pixmap(pymupdf.csRGB,pymupdf.IRect(0,0,2,2),False)
  pixmap.clear_with(255)
  payload=pixmap.tobytes('png')
  headers={'Content-Type':'image/png','X-Filename':quote('Blüte.png'),
           'X-CSRF-Token':self.boot['csrf']}
  upload=request.Request(self.base+'/api/images/upload',data=payload,headers=headers)
  with patch.dict(os.environ,{'WILDKRAEUTER_LIBRARY_UPLOAD':'1'}):
   with self.client.open(upload) as response:
    self.assertEqual(response.status,201)
    image=json.load(response)
   self.addCleanup(server.shutil.rmtree,server.DATA/'managed-documents',ignore_errors=True)
   self.assertEqual(self.call('/api/bootstrap')['managedImages'],[image])
   with self.client.open(self.base+image['image']) as response:
    self.assertEqual(response.headers.get_content_type(),'image/png')
    self.assertEqual(response.read(),payload)
   self.call('/api/images/delete',{'id':image['id']})
   with self.assertRaises(error.HTTPError) as ctx:self.client.open(self.base+image['image'])
   self.assertEqual(ctx.exception.code,404);ctx.exception.close()
 def test_tutor_uses_question_sources_to_check_paraphrased_answer(self):
  page=dict(title='01_Einstiegsmodul_Modulskript.pdf',doc='intro',page=5,text='Licht liefert Energie für die Fotosynthese.')
  with patch.object(server,'catalog',return_value={'pages':[page]}),patch.object(server,'hermes_chat',return_value='Antwort [1]') as tutor:
   self.call('/api/chat',{'message':'Frage mich zu den Grundlagen ab.'})
   self.call('/api/chat',{'message':'Sonnenstrahlen treiben den Vorgang an.'})
   self.assertEqual(tutor.call_args.args[2],[page])
   self.call('/api/chat/reset',{})
   reply=self.call('/api/chat',{'message':'Sonnenstrahlen treiben den Vorgang an.'})
   self.assertFalse(reply['quiz'])
   self.assertEqual(reply['sources'],[])
   self.assertEqual(tutor.call_count,2)
 def test_unconnected_tutor_is_explicit(self):
  with self.assertRaises(ValueError):server.hermes_chat({},'Hallo',[],[])
if __name__=='__main__':unittest.main()
