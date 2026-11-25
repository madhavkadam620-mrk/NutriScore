from ml.risk_screening import screen_nutritional_risks
from ml.ocr_engine import parse_ocr_nutrition_table
from ml.assistant_engine import answer_product_question
from ml import recommendation_engine

def test_missing_risk_is_not_favorable():
    assert screen_nutritional_risks({})['badge_variant'] == 'warning'

def test_zero_sugar_is_not_missing():
    assert '0g' in answer_product_question('sugar', {'nutrition_facts': {'sugar': 0}})

def test_ocr_units():
    n = parse_ocr_nutrition_table('Energy 400 kJ\nSodium 0.005 g')
    assert n['calories'] is None and n['energy_kj'] == 400 and n['sodium'] == 5

def test_alternatives_respect_category(monkeypatch):
    monkeypatch.setattr(recommendation_engine, 'get_products_index', lambda: [{'code':'1','nova_group':1,'categories':'fruit','nutriments':{}},{'code':'2','nova_group':2,'categories':'bread','nutriments':{}}])
    assert [x['barcode'] for x in recommendation_engine.find_healthier_alternatives('0','bread')] == ['2']
