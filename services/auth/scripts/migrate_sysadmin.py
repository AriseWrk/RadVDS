"""
Миграция: создание таблиц для системного администрирования
"""
import asyncio, sys, os
from datetime import datetime, timezone
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as session:
        # Servers table
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS servers (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                hostname VARCHAR(255) NOT NULL UNIQUE,
                ip_address VARCHAR(45) NOT NULL,
                os VARCHAR(100),
                role VARCHAR(100),
                status VARCHAR(20) DEFAULT 'unknown',
                cpu_percent FLOAT DEFAULT 0,
                memory_percent FLOAT DEFAULT 0,
                disk_percent FLOAT DEFAULT 0,
                uptime_hours FLOAT DEFAULT 0,
                last_check TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: servers")

        # Workstations table (50 PCs)
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS workstations (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                hostname VARCHAR(255) NOT NULL UNIQUE,
                ip_address VARCHAR(45),
                mac_address VARCHAR(17),
                department VARCHAR(255),
                user_name VARCHAR(255),
                os VARCHAR(100),
                cpu_model VARCHAR(255),
                ram_gb INT,
                disk_gb INT,
                status VARCHAR(20) DEFAULT 'unknown',
                is_online BOOLEAN DEFAULT FALSE,
                last_seen TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: workstations")

        # Network devices table
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS network_devices (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                ip_address VARCHAR(45) NOT NULL,
                mac_address VARCHAR(17),
                device_type VARCHAR(50),
                vendor VARCHAR(100),
                model VARCHAR(100),
                status VARCHAR(20) DEFAULT 'unknown',
                uptime_hours FLOAT DEFAULT 0,
                ports_total INT DEFAULT 0,
                ports_active INT DEFAULT 0,
                last_check TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: network_devices")

        # IP Phones table
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS ip_phones (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                extension VARCHAR(20) NOT NULL UNIQUE,
                name VARCHAR(255),
                user_name VARCHAR(255),
                department VARCHAR(255),
                ip_address VARCHAR(45),
                mac_address VARCHAR(17),
                vendor VARCHAR(100),
                model VARCHAR(100),
                status VARCHAR(20) DEFAULT 'unknown',
                registered BOOLEAN DEFAULT FALSE,
                last_seen TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: ip_phones")

        # Seed demo data
        result = await session.execute(text("SELECT COUNT(*) FROM servers"))
        if result.scalar() == 0:
            servers = [
                ("Main Server", "arise-main", "192.168.1.10", "Ubuntu 22.04", "Primary", "online", 25, 60, 45, 720),
                ("Database Server", "arise-db", "192.168.1.11", "Ubuntu 22.04", "PostgreSQL", "online", 40, 75, 70, 720),
                ("Auth Service", "arise-auth", "192.168.1.12", "Ubuntu 22.04", "FastAPI", "online", 15, 45, 30, 720),
                ("API Gateway", "arise-gw", "192.168.1.13", "Ubuntu 22.04", "Node.js", "online", 20, 40, 25, 720),
                ("Redis Cache", "arise-redis", "192.168.1.14", "Ubuntu 22.04", "Redis", "online", 5, 30, 20, 720),
                ("File Server", "arise-files", "192.168.1.15", "Windows Server 2022", "File Share", "online", 10, 55, 85, 480),
                ("PBX Server", "arise-pbx", "192.168.1.16", "FreePBX 16", "Asterisk", "online", 30, 50, 40, 960),
                ("Backup Server", "arise-backup", "192.168.1.17", "Ubuntu 22.04", "Backup", "online", 5, 70, 90, 168),
            ]
            for name, host, ip, os, role, status, cpu, mem, disk, uptime in servers:
                await session.execute(text("""
                    INSERT INTO servers (name, hostname, ip_address, os, role, status, cpu_percent, memory_percent, disk_percent, uptime_hours)
                    VALUES (:name, :host, :ip, :os, :role, :status, :cpu, :mem, :disk, :up)
                """), {"name": name, "host": host, "ip": ip, "os": os, "role": role, "status": status, "cpu": cpu, "mem": mem, "disk": disk, "up": uptime})
            print(f"✓ Seeded {len(servers)} servers")

        # Seed demo workstations
        result = await session.execute(text("SELECT COUNT(*) FROM workstations"))
        if result.scalar() == 0:
            departments = ["Отдел кадров", "Бухгалтерия", "ПТС", "Проектировщик", "Склад", "Юридический отдел", "Секретарь", "Диспетчера", "Отдел маркетинга", "Сервисная служба"]
            for i in range(1, 51):
                dept = departments[(i-1) % len(departments)]
                await session.execute(text("""
                    INSERT INTO workstations (name, hostname, ip_address, mac_address, department, user_name, os, cpu_model, ram_gb, disk_gb, status, is_online, last_seen)
                    VALUES (:name, :host, :ip, :mac, :dept, :user, :os, :cpu, :ram, :disk, :status, :online, :seen)
                """), {
                    "name": f"WS-{i:02d}", "host": f"ws-{i:02d}.arise.local",
                    "ip": f"192.168.2.{i}", "mac": f"AA:BB:CC:DD:{i//256:02X}:{i%256:02X}",
                    "dept": dept, "user": f"User {i}",
                    "os": "Windows 11 Pro" if i % 3 != 0 else "Windows 10 Pro",
                    "cpu": "Intel i5-12400" if i % 2 == 0 else "Intel i3-12100",
                    "ram": 16 if i % 3 == 0 else 8, "disk": 512 if i % 4 == 0 else 256,
                    "status": "online" if i % 7 != 0 else ("offline" if i % 13 == 0 else "warning"),
                    "online": i % 7 != 0 and i % 13 != 0, "seen": datetime.now(timezone.utc) if i % 7 != 0 else None
                })
            print("✓ Seeded 50 workstations")

        # Seed network devices
        result = await session.execute(text("SELECT COUNT(*) FROM network_devices"))
        if result.scalar() == 0:
            net_devices = [
                ("Core Switch", "192.168.1.1", "AA:11:BB:22:CC:33", "switch", "Cisco", "Catalyst 9300", "online", 8760, 48, 32),
                ("Distribution SW-1", "192.168.1.2", "AA:11:BB:22:CC:34", "switch", "Cisco", "Catalyst 9200", "online", 8760, 24, 18),
                ("Distribution SW-2", "192.168.1.3", "AA:11:BB:22:CC:35", "switch", "Cisco", "Catalyst 9200", "online", 8760, 24, 20),
                ("Access SW-1F", "192.168.1.10", "AA:11:BB:22:CC:40", "switch", "MikroTik", "CRS326", "online", 4380, 24, 16),
                ("Access SW-2F", "192.168.1.11", "AA:11:BB:22:CC:41", "switch", "MikroTik", "CRS326", "online", 4380, 24, 14),
                ("Access SW-3F", "192.168.1.12", "AA:11:BB:22:CC:42", "switch", "MikroTik", "CRS326", "online", 2190, 24, 22),
                ("Router Main", "192.168.1.254", "AA:11:BB:22:CC:01", "router", "MikroTik", "CCR2004", "online", 8760, 5, 5),
                ("Firewall", "192.168.1.253", "AA:11:BB:22:CC:02", "firewall", "Fortinet", "FortiGate 60F", "online", 8760, 8, 6),
                ("AP Floor 1", "192.168.1.50", "AA:11:BB:22:CC:50", "access_point", "Ubiquiti", "U6 Pro", "online", 2190, 0, 0),
                ("AP Floor 2", "192.168.1.51", "AA:11:BB:22:CC:51", "access_point", "Ubiquiti", "U6 Pro", "online", 2190, 0, 0),
                ("AP Floor 3", "192.168.1.52", "AA:11:BB:22:CC:52", "access_point", "Ubiquiti", "U6 Pro", "online", 1095, 0, 0),
                ("AP Warehouse", "192.168.1.53", "AA:11:BB:22:CC:53", "access_point", "Ubiquiti", "U6 Mesh", "offline", 0, 0, 0),
            ]
            for name, ip, mac, dtype, vendor, model, status, uptime, ports_t, ports_a in net_devices:
                await session.execute(text("""
                    INSERT INTO network_devices (name, ip_address, mac_address, device_type, vendor, model, status, uptime_hours, ports_total, ports_active)
                    VALUES (:name, :ip, :mac, :type, :vendor, :model, :status, :up, :pt, :pa)
                """), {"name": name, "ip": ip, "mac": mac, "type": dtype, "vendor": vendor, "model": model, "status": status, "up": uptime, "pt": ports_t, "pa": ports_a})
            print(f"✓ Seeded {len(net_devices)} network devices")

        # Seed IP phones
        result = await session.execute(text("SELECT COUNT(*) FROM ip_phones"))
        if result.scalar() == 0:
            phones = [
                ("101", "Приёмная", "Секретарь", "Секретарь", "192.168.1.201", "AA:22:33:44:01:01", "Yealink", "T46U", "online", True),
                ("102", "Бухгалтерия 1", "Иванова А.", "Бухгалтерия", "192.168.1.202", "AA:22:33:44:01:02", "Yealink", "T41U", "online", True),
                ("103", "Бухгалтерия 2", "Петрова Б.", "Бухгалтерия", "192.168.1.203", "AA:22:33:44:01:03", "Yealink", "T41U", "online", True),
                ("104", "HR отдел", "Сидорова В.", "Отдел кадров", "192.168.1.204", "AA:22:33:44:01:04", "Yealink", "T43U", "online", True),
                ("105", "Диспетчерская", "Козлов Г.", "Диспетчера", "192.168.1.205", "AA:22:33:44:01:05", "Fanvil", "X4U", "online", True),
                ("106", "ПТС офис", "Морозов Д.", "ПТС", "192.168.1.206", "AA:22:33:44:01:06", "Yealink", "T46U", "online", True),
                ("107", "Проектировщик 1", "Новиков Е.", "Проектировщик", "192.168.1.207", "AA:22:33:44:01:07", "Yealink", "T41U", "online", True),
                ("108", "Проектировщик 2", "Волков Ж.", "Проектировщик", "192.168.1.208", "AA:22:33:44:01:08", "Yealink", "T41U", "offline", False),
                ("200", "Конференц зал", "", "", "192.168.1.210", "AA:22:33:44:02:00", "Yealink", "CP960", "online", True),
                ("201", "Склад приёмка", "", "Склад", "192.168.2.201", "AA:22:33:44:02:01", "Fanvil", "X210", "online", True),
                ("202", "Склад отгрузка", "", "Склад", "192.168.2.202", "AA:22:33:44:02:02", "Fanvil", "X210", "offline", False),
                ("911", "Охрана КПП", "", "Охрана", "192.168.1.220", "AA:22:33:44:09:11", "Fanvil", "X3U", "online", True),
            ]
            for ext, name, user, dept, ip, mac, vendor, model, status, reg in phones:
                await session.execute(text("""
                    INSERT INTO ip_phones (extension, name, user_name, department, ip_address, mac_address, vendor, model, status, registered)
                    VALUES (:ext, :name, :user, :dept, :ip, :mac, :vendor, :model, :status, :reg)
                """), {"ext": ext, "name": name, "user": user, "dept": dept, "ip": ip, "mac": mac, "vendor": vendor, "model": model, "status": status, "reg": reg})
            print(f"✓ Seeded {len(phones)} IP phones")

        await session.commit()
        print("\n✓ Sysadmin tables migrated successfully!")

asyncio.run(migrate())
