import math

from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _


class CarMake(models.Model):
    """Справочник марок автомобилей"""
    
    name = models.CharField(max_length=120, unique=True, verbose_name='Марка')

    def __str__(self) -> str:
        return self.name
    
    class Meta:
        verbose_name = 'Марка автомобиля'
        verbose_name_plural = 'Марки автомобилей'


class CarModel(models.Model):
    make = models.ForeignKey(
        CarMake, on_delete=models.PROTECT, related_name='models', verbose_name='Марка'
    )
    name = models.CharField(max_length=120, verbose_name='Модель')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['make', 'name'], name='uniq_make_model'),
        ]
        verbose_name = 'Модель автомобиля'
        verbose_name_plural = 'Модели автомобилей'

    def __str__(self) -> str:
        return f"{self.make} {self.name}"


class Vehicle(models.Model):
    STATUS_AVAILABLE = 'available'
    STATUS_RENTED = 'rented'
    STATUS_SERVICE = 'service'
    STATUS_INACTIVE = 'inactive'
    STATUS_CHOICES = [
        (STATUS_AVAILABLE, _('Доступен')),
        (STATUS_RENTED, _('В аренде')),
        (STATUS_SERVICE, _('На обслуживании')),
        (STATUS_INACTIVE, _('Не активен')),
    ]

    model = models.ForeignKey(
        CarModel, on_delete=models.PROTECT, related_name='vehicles', verbose_name='Модель'
    )
    license_plate = models.CharField(max_length=20, unique=True, verbose_name='ГРНЗ')
    vin = models.CharField(max_length=32, unique=True, verbose_name='VIN')
    year = models.PositiveSmallIntegerField(verbose_name='Год выпуска')
    color = models.CharField(max_length=40, blank=True, verbose_name='Цвет')
    status = models.CharField(
        max_length=12, choices=STATUS_CHOICES, default=STATUS_AVAILABLE, verbose_name='Статус'
    )
    daily_rate = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name='Цена аренды в сутки'
    )
    prepayment_amount = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name='Предоплата'
    )
    current_odometer_km = models.PositiveIntegerField(default=0, verbose_name='Пробег (км)')
    purchase_date = models.DateField(null=True, blank=True, verbose_name='Дата покупки')
    purchase_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True, verbose_name='Цена покупки'
    )

    def __str__(self) -> str:
        return f"{self.license_plate} ({self.model})"

    class Meta:
        verbose_name = 'Автомобиль'
        verbose_name_plural = 'Автомобили'


class VehiclePhoto(models.Model):
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.CASCADE, related_name='photos', verbose_name='Автомобиль'
    )
    file = models.FileField(upload_to='vehicle-gallery/', verbose_name='Фото')
    caption = models.CharField(max_length=200, blank=True, verbose_name='Описание')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата добавления')

    def __str__(self) -> str:
        return f"Фото {self.vehicle}"

    class Meta:
        verbose_name = 'Фото автомобиля'
        verbose_name_plural = 'Галерея автомобилей'


class InsurancePolicy(models.Model):
    COVERAGE_OSAGO = 'osago'
    COVERAGE_KASKO = 'kasko'
    COVERAGE_OTHER = 'other'
    COVERAGE_CHOICES = [
        (COVERAGE_OSAGO, _('ОСАГО')),
        (COVERAGE_KASKO, _('КАСКО')),
        (COVERAGE_OTHER, _('Другое')),
    ]

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.CASCADE, related_name='insurance_policies',
        verbose_name='Автомобиль'
    )
    provider = models.CharField(max_length=120, verbose_name='Страховая компания')
    policy_number = models.CharField(max_length=80, verbose_name='Номер полиса')
    coverage_type = models.CharField(
        max_length=12, choices=COVERAGE_CHOICES, verbose_name='Тип покрытия'
    )
    valid_from = models.DateField(verbose_name='Действует с')
    valid_to = models.DateField(verbose_name='Действует по')
    file = models.FileField(upload_to='insurance/', blank=True, verbose_name='Файл полиса')

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['vehicle', 'policy_number'], name='uniq_vehicle_policy_number'
            ),
        ]
        verbose_name = 'Страховой полис'
        verbose_name_plural = 'Страховые полисы'

    def __str__(self) -> str:
        return f"{self.vehicle} - {self.policy_number}"


class Client(models.Model):
    full_name = models.CharField(max_length=200, verbose_name='ФИО')
    phone = models.CharField(max_length=30, blank=True, verbose_name='Телефон')
    email = models.EmailField(blank=True, verbose_name='Email')
    address = models.CharField(max_length=250, blank=True, verbose_name='Адрес')
    passport_number = models.CharField(max_length=40, blank=True, verbose_name='Паспорт')
    passport_issued_by = models.CharField(
        max_length=200, blank=True, verbose_name='Кем выдан паспорт'
    )
    passport_issue_date = models.DateField(null=True, blank=True, verbose_name='Дата выдачи')
    driver_license_number = models.CharField(
        max_length=40, blank=True, verbose_name='ВУ номер'
    )
    driver_license_category = models.CharField(
        max_length=40, blank=True, verbose_name='Категория ВУ'
    )
    driver_license_issue_date = models.DateField(
        null=True, blank=True, verbose_name='ВУ дата выдачи'
    )
    driver_license_expiry_date = models.DateField(
        null=True, blank=True, verbose_name='ВУ дата окончания'
    )
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return self.full_name

    class Meta:
        verbose_name = 'Клиент'
        verbose_name_plural = 'Клиенты'


class Rental(models.Model):
    STATUS_PLANNED = 'planned'
    STATUS_ACTIVE = 'active'
    STATUS_CLOSED = 'closed'
    STATUS_CANCELED = 'canceled'
    STATUS_CHOICES = [
        (STATUS_PLANNED, _('Запланирована')),
        (STATUS_ACTIVE, _('Активна')),
        (STATUS_CLOSED, _('Закрыта')),
        (STATUS_CANCELED, _('Отменена')),
    ]

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name='rentals', verbose_name='Автомобиль'
    )
    client = models.ForeignKey(
        Client, on_delete=models.PROTECT, related_name='rentals', verbose_name='Клиент'
    )
    start_datetime = models.DateTimeField(verbose_name='Начало аренды')
    end_datetime = models.DateTimeField(verbose_name='Окончание аренды')
    status = models.CharField(
        max_length=12, choices=STATUS_CHOICES, default=STATUS_PLANNED, verbose_name='Статус'
    )
    price_per_day = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name='Цена в сутки'
    )
    deposit = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name='Депозит'
    )
    total_price = models.DecimalField(
        max_digits=12, decimal_places=2, default=0, verbose_name='Итоговая сумма'
    )
    odometer_start_km = models.PositiveIntegerField(default=0, verbose_name='Пробег при выдаче')
    odometer_end_km = models.PositiveIntegerField(default=0, verbose_name='Пробег при возврате')
    fuel_start_percent = models.PositiveSmallIntegerField(
        default=100, verbose_name='Топливо при выдаче (%)'
    )
    fuel_end_percent = models.PositiveSmallIntegerField(
        default=100, verbose_name='Топливо при возврате (%)'
    )
    contract_file = models.FileField(
        upload_to='contracts/', blank=True, verbose_name='Договор'
    )
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return f"{self.client} - {self.vehicle}"

    def clean(self) -> None:
        if self.start_datetime and self.end_datetime:
            if self.end_datetime <= self.start_datetime:
                raise ValidationError(_('Дата окончания должна быть позже даты начала.'))
        if self.vehicle_id and self.start_datetime and self.end_datetime:
            overlap_qs = (
                Rental.objects.filter(
                    vehicle_id=self.vehicle_id,
                    status__in=[self.STATUS_PLANNED, self.STATUS_ACTIVE],
                )
                .exclude(pk=self.pk)
                .filter(
                    start_datetime__lt=self.end_datetime,
                    end_datetime__gt=self.start_datetime,
                )
            )
            if overlap_qs.exists():
                raise ValidationError(_('Период аренды пересекается для этого автомобиля.'))
        super().clean()

    def save(self, *args, **kwargs) -> None:
        if self.start_datetime and self.end_datetime:
            seconds = (self.end_datetime - self.start_datetime).total_seconds()
            days = max(1, math.ceil(seconds / 86400))
            self.total_price = (self.price_per_day or 0) * days
        super().save(*args, **kwargs)

    class Meta:
        verbose_name = 'Аренда'
        verbose_name_plural = 'Аренды'


class Reservation(models.Model):
    STATUS_REQUESTED = 'requested'
    STATUS_CONFIRMED = 'confirmed'
    STATUS_CANCELED = 'canceled'
    STATUS_CHOICES = [
        (STATUS_REQUESTED, _('Запрошена')),
        (STATUS_CONFIRMED, _('Подтверждена')),
        (STATUS_CANCELED, _('Отменена')),
    ]

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name='reservations', verbose_name='Автомобиль'
    )
    client = models.ForeignKey(
        Client, on_delete=models.PROTECT, related_name='reservations', verbose_name='Клиент'
    )
    start_datetime = models.DateTimeField(verbose_name='Начало брони')
    end_datetime = models.DateTimeField(verbose_name='Окончание брони')
    status = models.CharField(
        max_length=12, choices=STATUS_CHOICES, default=STATUS_REQUESTED, verbose_name='Статус'
    )
    expected_price = models.DecimalField(
        max_digits=12, decimal_places=2, default=0, verbose_name='Ожидаемая сумма'
    )
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return f"Reservation {self.client} - {self.vehicle}"

    def clean(self) -> None:
        if self.start_datetime and self.end_datetime:
            if self.end_datetime <= self.start_datetime:
                raise ValidationError(_('Дата окончания должна быть позже даты начала.'))
        if self.vehicle_id and self.start_datetime and self.end_datetime:
            rental_overlap = (
                Rental.objects.filter(
                    vehicle_id=self.vehicle_id,
                    status__in=[Rental.STATUS_PLANNED, Rental.STATUS_ACTIVE],
                )
                .filter(
                    start_datetime__lt=self.end_datetime,
                    end_datetime__gt=self.start_datetime,
                )
            )
            if rental_overlap.exists():
                raise ValidationError(_('Выбранный период уже занят арендой.'))

            reservation_overlap = (
                Reservation.objects.filter(
                    vehicle_id=self.vehicle_id,
                    status__in=[self.STATUS_REQUESTED, self.STATUS_CONFIRMED],
                )
                .exclude(pk=self.pk)
                .filter(
                    start_datetime__lt=self.end_datetime,
                    end_datetime__gt=self.start_datetime,
                )
            )
            if reservation_overlap.exists():
                raise ValidationError(_('Выбранный период уже забронирован.'))
        super().clean()

    class Meta:
        verbose_name = 'Бронирование'
        verbose_name_plural = 'Бронирования'


class Payment(models.Model):
    METHOD_CASH = 'cash'
    METHOD_CARD = 'card'
    METHOD_TRANSFER = 'transfer'
    METHOD_CHOICES = [
        (METHOD_CASH, _('Наличные')),
        (METHOD_CARD, _('Карта')),
        (METHOD_TRANSFER, _('Перевод')),
    ]

    TYPE_RENT = 'rent'
    TYPE_DEPOSIT = 'deposit'
    TYPE_FINE = 'fine'
    TYPE_REFUND = 'refund'
    TYPE_CHOICES = [
        (TYPE_RENT, _('Аренда')),
        (TYPE_DEPOSIT, _('Депозит')),
        (TYPE_FINE, _('Штраф')),
        (TYPE_REFUND, _('Возврат')),
    ]

    rental = models.ForeignKey(
        Rental, on_delete=models.PROTECT, related_name='payments', verbose_name='Аренда'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Сумма')
    currency = models.CharField(max_length=3, default='KZT', verbose_name='Валюта')
    paid_at = models.DateTimeField(verbose_name='Дата оплаты')
    method = models.CharField(max_length=12, choices=METHOD_CHOICES, verbose_name='Способ оплаты')
    payment_type = models.CharField(max_length=12, choices=TYPE_CHOICES, verbose_name='Тип платежа')
    reference = models.CharField(max_length=120, blank=True, verbose_name='Реквизиты')
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return f"{self.payment_type} {self.amount} {self.currency}"

    class Meta:
        verbose_name = 'Платеж'
        verbose_name_plural = 'Платежи'


class Inspection(models.Model):
    rental = models.ForeignKey(
        Rental, on_delete=models.PROTECT, related_name='inspections', verbose_name='Аренда'
    )
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name='inspections', verbose_name='Автомобиль'
    )
    inspected_at = models.DateTimeField(verbose_name='Дата осмотра')
    inspector_name = models.CharField(max_length=120, blank=True, verbose_name='Инспектор')
    odometer_km = models.PositiveIntegerField(default=0, verbose_name='Пробег (км)')
    fuel_percent = models.PositiveSmallIntegerField(default=100, verbose_name='Топливо (%)')
    damage_notes = models.TextField(blank=True, verbose_name='Описание повреждений')
    document_file = models.FileField(
        upload_to='inspections/', blank=True, verbose_name='Документ осмотра'
    )

    def __str__(self) -> str:
        return f"Inspection {self.vehicle} - {self.inspected_at:%Y-%m-%d %H:%M}"

    class Meta:
        verbose_name = 'Осмотр'
        verbose_name_plural = 'Осмотры'


class InspectionChecklistItem(models.Model):
    CONDITION_OK = 'ok'
    CONDITION_DAMAGED = 'damaged'
    CONDITION_MISSING = 'missing'
    CONDITION_CHOICES = [
        (CONDITION_OK, _('Исправно')),
        (CONDITION_DAMAGED, _('Повреждено')),
        (CONDITION_MISSING, _('Отсутствует')),
    ]

    inspection = models.ForeignKey(
        Inspection, on_delete=models.CASCADE, related_name='checklist_items',
        verbose_name='Осмотр'
    )
    item = models.CharField(max_length=120, verbose_name='Пункт')
    condition = models.CharField(
        max_length=12, choices=CONDITION_CHOICES, default=CONDITION_OK, verbose_name='Состояние'
    )
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return f"{self.item} - {self.condition}"

    class Meta:
        verbose_name = 'Пункт чек-листа осмотра'
        verbose_name_plural = 'Пункты чек-листа осмотра'


class InspectionAttachment(models.Model):
    MEDIA_PHOTO = 'photo'
    MEDIA_VIDEO = 'video'
    MEDIA_DOC = 'document'
    MEDIA_CHOICES = [
        (MEDIA_PHOTO, _('Фото')),
        (MEDIA_VIDEO, _('Видео')),
        (MEDIA_DOC, _('Документ')),
    ]

    inspection = models.ForeignKey(
        Inspection, on_delete=models.CASCADE, related_name='attachments', verbose_name='Осмотр'
    )
    file = models.FileField(upload_to='inspection-attachments/', verbose_name='Файл')
    media_type = models.CharField(
        max_length=12, choices=MEDIA_CHOICES, default=MEDIA_PHOTO, verbose_name='Тип файла'
    )
    description = models.CharField(max_length=200, blank=True, verbose_name='Описание')

    def __str__(self) -> str:
        return f"Inspection attachment {self.id}"

    class Meta:
        verbose_name = 'Вложение осмотра'
        verbose_name_plural = 'Вложения осмотра'


class Accident(models.Model):
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name='accidents', verbose_name='Автомобиль'
    )
    rental = models.ForeignKey(
        Rental, on_delete=models.SET_NULL, related_name='accidents', null=True, blank=True,
        verbose_name='Аренда'
    )
    happened_at = models.DateTimeField(verbose_name='Дата происшествия')
    location = models.CharField(max_length=200, verbose_name='Место')
    description = models.TextField(blank=True, verbose_name='Описание')
    is_guilty = models.BooleanField(default=False, verbose_name='Виновен')
    police_report_number = models.CharField(max_length=80, blank=True, verbose_name='Номер протокола')

    def __str__(self) -> str:
        return f"{self.vehicle} - {self.happened_at:%Y-%m-%d %H:%M}"

    class Meta:
        verbose_name = 'Происшествие'
        verbose_name_plural = 'Происшествия'


class AccidentParticipant(models.Model):
    ROLE_DRIVER = 'driver'
    ROLE_OWNER = 'owner'
    ROLE_THIRD_PARTY = 'third_party'
    ROLE_CHOICES = [
        (ROLE_DRIVER, _('Водитель')),
        (ROLE_OWNER, _('Владелец')),
        (ROLE_THIRD_PARTY, _('Третье лицо')),
    ]

    accident = models.ForeignKey(
        Accident, on_delete=models.CASCADE, related_name='participants', verbose_name='Происшествие'
    )
    client = models.ForeignKey(
        Client, on_delete=models.SET_NULL, null=True, blank=True, verbose_name='Клиент'
    )
    name = models.CharField(max_length=200, verbose_name='ФИО')
    role = models.CharField(
        max_length=20, choices=ROLE_CHOICES, default=ROLE_THIRD_PARTY, verbose_name='Роль'
    )
    is_guilty = models.BooleanField(default=False, verbose_name='Виновен')
    notes = models.TextField(blank=True, verbose_name='Примечания')

    def __str__(self) -> str:
        return f"{self.name} ({self.role})"

    class Meta:
        verbose_name = 'Участник происшествия'
        verbose_name_plural = 'Участники происшествий'


class AccidentAttachment(models.Model):
    accident = models.ForeignKey(
        Accident, on_delete=models.CASCADE, related_name='attachments', verbose_name='Происшествие'
    )
    file = models.FileField(upload_to='accidents/', verbose_name='Файл')
    description = models.CharField(max_length=200, blank=True, verbose_name='Описание')

    def __str__(self) -> str:
        return f"Attachment {self.id}"

    class Meta:
        verbose_name = 'Вложение происшествия'
        verbose_name_plural = 'Вложения происшествий'


class ExpenseCategory(models.Model):
    name = models.CharField(max_length=120, unique=True, verbose_name='Категория')
    description = models.CharField(max_length=200, blank=True, verbose_name='Описание')

    def __str__(self) -> str:
        return self.name

    class Meta:
        verbose_name = 'Категория затрат'
        verbose_name_plural = 'Категории затрат'


class Expense(models.Model):
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.SET_NULL, null=True, blank=True, verbose_name='Автомобиль'
    )
    category = models.ForeignKey(
        ExpenseCategory, on_delete=models.PROTECT, related_name='expenses', verbose_name='Категория'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Сумма')
    currency = models.CharField(max_length=3, default='KZT', verbose_name='Валюта')
    incurred_on = models.DateField(verbose_name='Дата расхода')
    vendor = models.CharField(max_length=120, blank=True, verbose_name='Поставщик')
    mileage_km = models.PositiveIntegerField(null=True, blank=True, verbose_name='Пробег (км)')
    receipt_file = models.FileField(upload_to='expenses/', blank=True, verbose_name='Чек')
    description = models.TextField(blank=True, verbose_name='Описание')

    def __str__(self) -> str:
        return f"{self.category} - {self.amount} {self.currency}"

    class Meta:
        verbose_name = 'Затрата'
        verbose_name_plural = 'Затраты'
