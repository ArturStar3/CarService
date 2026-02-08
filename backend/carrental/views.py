from rest_framework import viewsets

from .models import (
	Accident,
	AccidentAttachment,
	AccidentParticipant,
	CarMake,
	CarModel,
	Client,
	Expense,
	ExpenseCategory,
	InsurancePolicy,
	Inspection,
	InspectionAttachment,
	InspectionChecklistItem,
	Payment,
	Rental,
	Reservation,
	VehiclePhoto,
	Vehicle,
)
from .serializers import (
	AccidentAttachmentSerializer,
	AccidentParticipantSerializer,
	AccidentSerializer,
	CarMakeSerializer,
	CarModelSerializer,
	ClientSerializer,
	ExpenseCategorySerializer,
	ExpenseSerializer,
	InsurancePolicySerializer,
	InspectionSerializer,
	InspectionAttachmentSerializer,
	InspectionChecklistItemSerializer,
	PaymentSerializer,
	RentalSerializer,
	ReservationSerializer,
	VehiclePhotoSerializer,
	VehicleSerializer,
)


class CarMakeViewSet(viewsets.ModelViewSet):
	queryset = CarMake.objects.all()
	serializer_class = CarMakeSerializer


class CarModelViewSet(viewsets.ModelViewSet):
	queryset = CarModel.objects.select_related('make').all()
	serializer_class = CarModelSerializer


class VehicleViewSet(viewsets.ModelViewSet):
	queryset = Vehicle.objects.select_related('model', 'model__make').all()
	serializer_class = VehicleSerializer


class VehiclePhotoViewSet(viewsets.ModelViewSet):
	queryset = VehiclePhoto.objects.select_related('vehicle').all()
	serializer_class = VehiclePhotoSerializer


class InsurancePolicyViewSet(viewsets.ModelViewSet):
	queryset = InsurancePolicy.objects.select_related('vehicle').all()
	serializer_class = InsurancePolicySerializer


class ClientViewSet(viewsets.ModelViewSet):
	queryset = Client.objects.all()
	serializer_class = ClientSerializer


class RentalViewSet(viewsets.ModelViewSet):
	queryset = Rental.objects.select_related('vehicle', 'client').all()
	serializer_class = RentalSerializer


class ReservationViewSet(viewsets.ModelViewSet):
	queryset = Reservation.objects.select_related('vehicle', 'client').all()
	serializer_class = ReservationSerializer


class PaymentViewSet(viewsets.ModelViewSet):
	queryset = Payment.objects.select_related('rental').all()
	serializer_class = PaymentSerializer


class InspectionViewSet(viewsets.ModelViewSet):
	queryset = Inspection.objects.select_related('rental', 'vehicle').all()
	serializer_class = InspectionSerializer


class InspectionChecklistItemViewSet(viewsets.ModelViewSet):
	queryset = InspectionChecklistItem.objects.select_related('inspection').all()
	serializer_class = InspectionChecklistItemSerializer


class InspectionAttachmentViewSet(viewsets.ModelViewSet):
	queryset = InspectionAttachment.objects.select_related('inspection').all()
	serializer_class = InspectionAttachmentSerializer


class AccidentViewSet(viewsets.ModelViewSet):
	queryset = Accident.objects.select_related('vehicle', 'rental').all()
	serializer_class = AccidentSerializer


class AccidentParticipantViewSet(viewsets.ModelViewSet):
	queryset = AccidentParticipant.objects.select_related('accident', 'client').all()
	serializer_class = AccidentParticipantSerializer


class AccidentAttachmentViewSet(viewsets.ModelViewSet):
	queryset = AccidentAttachment.objects.select_related('accident').all()
	serializer_class = AccidentAttachmentSerializer


class ExpenseCategoryViewSet(viewsets.ModelViewSet):
	queryset = ExpenseCategory.objects.all()
	serializer_class = ExpenseCategorySerializer


class ExpenseViewSet(viewsets.ModelViewSet):
	queryset = Expense.objects.select_related('vehicle', 'category').all()
	serializer_class = ExpenseSerializer
