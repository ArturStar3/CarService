from rest_framework import serializers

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


class CarMakeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarMake
        fields = '__all__'


class CarModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarModel
        fields = '__all__'


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'


class VehiclePhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehiclePhoto
        fields = '__all__'


class InsurancePolicySerializer(serializers.ModelSerializer):
    class Meta:
        model = InsurancePolicy
        fields = '__all__'


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'


class RentalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rental
        fields = '__all__'

    def validate(self, attrs):
        instance = self.instance or Rental()
        for key, value in attrs.items():
            setattr(instance, key, value)
        if instance.vehicle_id and instance.start_datetime and instance.end_datetime:
            instance.clean()
        return attrs


class ReservationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reservation
        fields = '__all__'

    def validate(self, attrs):
        instance = self.instance or Reservation()
        for key, value in attrs.items():
            setattr(instance, key, value)
        if instance.vehicle_id and instance.start_datetime and instance.end_datetime:
            instance.clean()
        return attrs


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class InspectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inspection
        fields = '__all__'


class InspectionChecklistItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionChecklistItem
        fields = '__all__'


class InspectionAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionAttachment
        fields = '__all__'


class AccidentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Accident
        fields = '__all__'


class AccidentParticipantSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccidentParticipant
        fields = '__all__'


class AccidentAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccidentAttachment
        fields = '__all__'


class ExpenseCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ExpenseCategory
        fields = '__all__'


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = '__all__'
