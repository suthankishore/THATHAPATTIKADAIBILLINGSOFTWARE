from decimal import Decimal
from app.models.bill import Bill
from app.models.product import Product
from app.models.bill_item import BillItem

def test_create_bill_cash_success(client, auth_headers):
    # Parotta is id 1 (₹7), Chicken Fry is id 2 (₹50)
    payload = {
        "payment_method": "CASH",
        "cash_received": 150,
        "discount": 0,
        "items": [
            {"product_id": 1, "quantity": 3},  # 3 * 7 = 21
            {"product_id": 2, "quantity": 2},  # 2 * 50 = 100
        ]
    }
    res = client.post("/api/bills", json=payload, headers=auth_headers)
    assert res.status_code == 201
    data = res.get_json()
    bill = data["bill"]

    assert bill["total"] == 121.0
    assert bill["subtotal"] == 121.0
    assert bill["cash_received"] == 150.0
    assert bill["change_amount"] == 29.0
    assert bill["status"] == "COMPLETED"
    assert len(bill["items"]) == 2

def test_price_snapshot_protection(client, auth_headers):
    """
    CRITICAL REQUIREMENT: Changing products.current_price must NEVER alter historical bills.
    """
    # Create bill with Parotta @ ₹7
    res = client.post("/api/bills", json={
        "payment_method": "UPI",
        "items": [{"product_id": 1, "quantity": 5}] # 5 * 7 = 35
    }, headers=auth_headers)
    assert res.status_code == 201
    bill_id = res.get_json()["bill"]["id"]

    # Now admin changes Parotta price to ₹12
    update_res = client.put("/api/products/1", json={"current_price": 12.00}, headers=auth_headers)
    assert update_res.status_code == 200

    # Fetch original bill and assert that its unit price and line total are still ₹7 and ₹35!
    fetch_res = client.get(f"/api/bills/{bill_id}", headers=auth_headers)
    historical_bill = fetch_res.get_json()["bill"]
    item = historical_bill["items"][0]

    assert item["unit_price"] == 7.00
    assert item["line_total"] == 35.00
    assert historical_bill["total"] == 35.00

def test_cash_insufficient_amount_fails(client, auth_headers):
    # Total is ₹7, cash received is ₹5 (insufficient)
    payload = {
        "payment_method": "CASH",
        "cash_received": 5,
        "items": [{"product_id": 1, "quantity": 1}]
    }
    res = client.post("/api/bills", json=payload, headers=auth_headers)
    assert res.status_code == 400
    assert "less than total bill amount" in res.get_json()["error"]

def test_cancel_bill_success(client, auth_headers):
    # Create bill
    res = client.post("/api/bills", json={
        "payment_method": "UPI",
        "items": [{"product_id": 1, "quantity": 2}]
    }, headers=auth_headers)
    bill_id = res.get_json()["bill"]["id"]

    # Cancel bill
    cancel_res = client.post(f"/api/bills/{bill_id}/cancel", json={
        "reason": "Customer changed mind"
    }, headers=auth_headers)
    assert cancel_res.status_code == 200
    data = cancel_res.get_json()["bill"]

    assert data["status"] == "CANCELLED"
    assert data["cancellation_reason"] == "Customer changed mind"
    assert data["cancelled_at"] is not None
