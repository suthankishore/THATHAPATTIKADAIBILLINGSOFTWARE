from datetime import datetime, timezone
from app.extensions import db

class Bill(db.Model):
    __tablename__ = "bills"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    bill_number = db.Column(db.Integer, unique=True, nullable=False, index=True)
    bill_date = db.Column(db.Date, nullable=False, index=True)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=False, index=True)
    subtotal = db.Column(db.Numeric(10, 2), nullable=False)
    discount = db.Column(db.Numeric(10, 2), default=0.00, nullable=False)
    total = db.Column(db.Numeric(10, 2), nullable=False)
    payment_method = db.Column(db.String(20), nullable=False, index=True)  # 'CASH' or 'UPI'
    cash_received = db.Column(db.Numeric(10, 2), nullable=True)
    change_amount = db.Column(db.Numeric(10, 2), default=0.00, nullable=False)
    status = db.Column(db.String(20), default="COMPLETED", nullable=False, index=True)  # 'COMPLETED' or 'CANCELLED'
    
    created_by = db.Column(db.Integer, db.ForeignKey("admins.id", ondelete="SET NULL"), nullable=True)
    cancelled_at = db.Column(db.DateTime(timezone=True), nullable=True)
    cancelled_by = db.Column(db.Integer, db.ForeignKey("admins.id", ondelete="SET NULL"), nullable=True)
    cancellation_reason = db.Column(db.String(500), nullable=True)
    
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    items = db.relationship("BillItem", back_populates="bill", cascade="all, delete-orphan", order_by="BillItem.id")
    creator = db.relationship("Admin", foreign_keys=[created_by])
    canceller = db.relationship("Admin", foreign_keys=[cancelled_by])

    def to_dict(self, include_items=True):
        data = {
            "id": self.id,
            "bill_number": self.bill_number,
            "bill_number_formatted": f"#{self.bill_number:06d}",
            "bill_date": self.bill_date.isoformat() if self.bill_date else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "subtotal": float(self.subtotal),
            "discount": float(self.discount),
            "total": float(self.total),
            "payment_method": self.payment_method,
            "cash_received": float(self.cash_received) if self.cash_received is not None else None,
            "change_amount": float(self.change_amount),
            "status": self.status,
            "created_by": self.created_by,
            "cancelled_at": self.cancelled_at.isoformat() if self.cancelled_at else None,
            "cancelled_by": self.cancelled_by,
            "cancellation_reason": self.cancellation_reason,
            "items_count": len(self.items) if self.items else 0,
        }
        if include_items and self.items:
            data["items"] = [item.to_dict() for item in self.items]
        return data
