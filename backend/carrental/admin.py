from django.contrib import admin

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

admin.site.register(CarMake)
admin.site.register(CarModel)
admin.site.register(Vehicle)
admin.site.register(VehiclePhoto)
admin.site.register(InsurancePolicy)
admin.site.register(Client)
admin.site.register(Rental)
admin.site.register(Reservation)
admin.site.register(Payment)
admin.site.register(Inspection)
admin.site.register(InspectionChecklistItem)
admin.site.register(InspectionAttachment)
admin.site.register(Accident)
admin.site.register(AccidentParticipant)
admin.site.register(AccidentAttachment)
admin.site.register(ExpenseCategory)
admin.site.register(Expense)
