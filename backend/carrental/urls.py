from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AccidentAttachmentViewSet,
    AccidentParticipantViewSet,
    AccidentViewSet,
    CarMakeViewSet,
    CarModelViewSet,
    ClientViewSet,
    ExpenseCategoryViewSet,
    ExpenseViewSet,
    InsurancePolicyViewSet,
    InspectionViewSet,
    InspectionAttachmentViewSet,
    InspectionChecklistItemViewSet,
    PaymentViewSet,
    RentalViewSet,
    ReservationViewSet,
    VehiclePhotoViewSet,
    VehicleViewSet,
)

router = DefaultRouter()
router.register('car-makes', CarMakeViewSet)
router.register('car-models', CarModelViewSet)
router.register('vehicles', VehicleViewSet)
router.register('vehicle-photos', VehiclePhotoViewSet)
router.register('insurance-policies', InsurancePolicyViewSet)
router.register('clients', ClientViewSet)
router.register('rentals', RentalViewSet)
router.register('reservations', ReservationViewSet)
router.register('payments', PaymentViewSet)
router.register('inspections', InspectionViewSet)
router.register('inspection-checklist-items', InspectionChecklistItemViewSet)
router.register('inspection-attachments', InspectionAttachmentViewSet)
router.register('accidents', AccidentViewSet)
router.register('accident-participants', AccidentParticipantViewSet)
router.register('accident-attachments', AccidentAttachmentViewSet)
router.register('expense-categories', ExpenseCategoryViewSet)
router.register('expenses', ExpenseViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
