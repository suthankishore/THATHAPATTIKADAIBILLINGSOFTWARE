from datetime import datetime, timezone

def test_dashboard_metrics_and_cancelled_exclusion(client, auth_headers):
    today_str = datetime.now(timezone.utc).date().isoformat()

    # Bill 1: CASH ₹70
    b1_res = client.post("/api/bills", json={
        "payment_method": "CASH",
        "cash_received": 100,
        "items": [{"product_id": 1, "quantity": 10}] # 10 * 7 = 70
    }, headers=auth_headers)
    assert b1_res.status_code == 201

    # Bill 2: UPI ₹50
    b2_res = client.post("/api/bills", json={
        "payment_method": "UPI",
        "items": [{"product_id": 2, "quantity": 1}] # 1 * 50 = 50
    }, headers=auth_headers)
    assert b2_res.status_code == 201

    # Check Dashboard
    dash_res = client.get(f"/api/dashboard?date={today_str}", headers=auth_headers)
    assert dash_res.status_code == 200
    dash = dash_res.get_json()

    assert dash["total_sales"] == 120.0
    assert dash["total_bills"] == 2
    assert dash["cash_sales"] == 70.0
    assert dash["upi_sales"] == 50.0
    assert dash["average_bill"] == 60.0

    # Bill 3: CASH ₹50 (to be cancelled)
    b3_res = client.post("/api/bills", json={
        "payment_method": "CASH",
        "cash_received": 50,
        "items": [{"product_id": 2, "quantity": 1}] # 1 * 50 = 50
    }, headers=auth_headers)
    b3_id = b3_res.get_json()["bill"]["id"]

    # Cancel Bill 3
    client.post(f"/api/bills/{b3_id}/cancel", json={"reason": "Incorrect order"}, headers=auth_headers)

    # Re-check Dashboard: total sales must STILL be 120.0, bills count 2
    dash_res2 = client.get(f"/api/dashboard?date={today_str}", headers=auth_headers)
    dash2 = dash_res2.get_json()

    assert dash2["total_sales"] == 120.0
    assert dash2["total_bills"] == 2
    assert dash2["cash_sales"] == 70.0
    assert dash2["cancelled_summary"]["count"] == 1
    assert dash2["cancelled_summary"]["amount"] == 50.0
