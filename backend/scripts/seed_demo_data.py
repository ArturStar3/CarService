from datetime import datetime, timedelta

from django.core.files.base import ContentFile

from carrental.models import (
    Accident,
    CarMake,
    CarModel,
    Client,
    Expense,
    ExpenseCategory,
    InsurancePolicy,
    Payment,
    Rental,
    Vehicle,
    VehiclePhoto,
)


def run():
    make, _ = CarMake.objects.get_or_create(name='BYD')
    model, _ = CarModel.objects.get_or_create(make=make, name='SEAL')

    categories = {
        'Налоги': 'Транспортный налог',
        'Обслуживание': 'Плановое ТО и расходники',
        'Ремонт': 'Внеплановый ремонт',
    }
    expense_categories = {}
    for name, desc in categories.items():
        expense_categories[name], _ = ExpenseCategory.objects.get_or_create(
            name=name,
            defaults={'description': desc},
        )

    base_plate = ['A123BC77', 'B456CD77', 'C789DE77', 'D012EF77', 'E345FG77', 'F678GH77']
    colors = ['Белый', 'Черный', 'Серебристый', 'Синий', 'Красный', 'Графит']
    years = [2024, 2024, 2025, 2025, 2023, 2024]

    vehicles = []
    for idx in range(6):
        vehicle, _ = Vehicle.objects.get_or_create(
            license_plate=base_plate[idx],
            defaults={
                'model': model,
                'vin': f'BYDSEALVIN{idx + 1:05d}',
                'year': years[idx],
                'color': colors[idx],
                'status': 'available',
                'daily_rate': 5500 + idx * 250,
                'prepayment_amount': 15000 + idx * 1000,
                'current_odometer_km': 12000 + idx * 500,
                'purchase_date': datetime(2023, 6, 1).date(),
                'purchase_price': 3200000 + idx * 50000,
            },
        )
        vehicles.append(vehicle)

    for idx, vehicle in enumerate(vehicles):
        InsurancePolicy.objects.get_or_create(
            vehicle=vehicle,
            policy_number=f'OSAGO-{idx + 1:04d}',
            defaults={
                'provider': 'Ингосстрах',
                'coverage_type': 'osago',
                'valid_from': datetime(2025, 1, 1).date(),
                'valid_to': datetime(2025, 12, 31).date(),
            },
        )
        InsurancePolicy.objects.get_or_create(
            vehicle=vehicle,
            policy_number=f'KASKO-{idx + 1:04d}',
            defaults={
                'provider': 'РЕСО',
                'coverage_type': 'kasko',
                'valid_from': datetime(2025, 1, 1).date(),
                'valid_to': datetime(2025, 12, 31).date(),
            },
        )

        for i in range(3):
            filename = f"{vehicle.license_plate.lower()}_{i + 1}.jpg"
            content = ContentFile(b'DEMO IMAGE')
            photo = VehiclePhoto(vehicle=vehicle, caption=f'Фото {i + 1}')
            photo.file.save(filename, content, save=True)

        Expense.objects.get_or_create(
            vehicle=vehicle,
            category=expense_categories['Налоги'],
            incurred_on=datetime(2025, 2, 10).date(),
            defaults={'amount': 18000, 'currency': 'KZT', 'vendor': 'ФНС'},
        )
        Expense.objects.get_or_create(
            vehicle=vehicle,
            category=expense_categories['Обслуживание'],
            incurred_on=datetime(2025, 3, 15).date(),
            defaults={'amount': 12000, 'currency': 'KZT', 'vendor': 'Официальный сервис'},
        )
        Expense.objects.get_or_create(
            vehicle=vehicle,
            category=expense_categories['Ремонт'],
            incurred_on=datetime(2025, 4, 20).date(),
            defaults={'amount': 22000, 'currency': 'KZT', 'vendor': 'Сервисный центр'},
        )

    clients = []
    client_names = [
        'Айгерим К.',
        'Нурсултан Б.',
        'Данияр С.',
        'Жанна Т.',
    ]
    for name in client_names:
        client, _ = Client.objects.get_or_create(full_name=name)
        clients.append(client)

    rentals = []
    for idx in range(3):
        start = datetime(2025, 1, 10 + idx * 7, 10, 0)
        end = start + timedelta(days=3)
        rental, _ = Rental.objects.get_or_create(
            vehicle=vehicles[idx],
            client=clients[idx % len(clients)],
            start_datetime=start,
            end_datetime=end,
            defaults={
                'status': 'closed',
                'price_per_day': vehicles[idx].daily_rate,
                'deposit': vehicles[idx].prepayment_amount,
            },
        )
        rentals.append(rental)

    Payment.objects.get_or_create(
        rental=rentals[0],
        paid_at=datetime(2025, 1, 9, 12, 0),
        amount=rentals[0].total_price,
        defaults={
            'currency': 'KZT',
            'method': 'card',
            'payment_type': 'rent',
        },
    )
    Payment.objects.get_or_create(
        rental=rentals[1],
        paid_at=datetime(2025, 1, 16, 12, 0),
        amount=rentals[1].total_price,
        defaults={
            'currency': 'KZT',
            'method': 'transfer',
            'payment_type': 'rent',
        },
    )
    Payment.objects.get_or_create(
        rental=rentals[2],
        paid_at=datetime(2025, 1, 23, 12, 0),
        amount=rentals[2].total_price,
        defaults={
            'currency': 'KZT',
            'method': 'cash',
            'payment_type': 'rent',
        },
    )

    Accident.objects.get_or_create(
        vehicle=vehicles[0],
        happened_at=datetime(2025, 2, 5, 9, 30),
        defaults={
            'location': 'Алматы, Аль-Фараби',
            'description': 'Небольшое повреждение бампера',
            'is_guilty': False,
        },
    )
    Accident.objects.get_or_create(
        vehicle=vehicles[2],
        happened_at=datetime(2025, 3, 2, 18, 15),
        defaults={
            'location': 'Астана, пр. Туран',
            'description': 'Царапина на двери',
            'is_guilty': True,
        },
    )

    print('Seed data created/updated.')


if __name__ == '__main__':
    run()
