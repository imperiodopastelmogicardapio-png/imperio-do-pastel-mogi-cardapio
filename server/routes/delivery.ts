import { Router } from 'express';
import { getDB, saveDB } from '../db';
import { DeliveryDriver, DeliveryZone } from '../../src/types';

const router = Router();

// Drivers
router.get('/drivers', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.drivers.filter((d) => d.storeId === storeId));
});

router.post('/drivers', (req, res) => {
  const { name, phone, vehicle, storeId } = req.body;
  const db = getDB();
  const newDriver: DeliveryDriver = {
    id: `drv-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    name,
    phone,
    vehicle: vehicle || 'Motocicleta',
    status: 'DISPONIVEL',
    activeDeliveriesCount: 0,
    totalDeliveriesCompleted: 0,
  };

  db.drivers.push(newDriver);
  saveDB(db);
  res.status(201).json(newDriver);
});

router.put('/drivers/:id/status', (req, res) => {
  const { status } = req.body;
  const db = getDB();
  const idx = db.drivers.findIndex((d) => d.id === req.params.id);
  if (idx !== -1) {
    db.drivers[idx].status = status;
    saveDB(db);
    res.json(db.drivers[idx]);
  } else {
    res.status(404).json({ error: 'Entregador não encontrado.' });
  }
});

// Zones
router.get('/zones', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.deliveryZones.filter((z) => z.storeId === storeId));
});

router.post('/zones', (req, res) => {
  const { neighborhood, deliveryFee, estimatedMinutes, storeId } = req.body;
  const db = getDB();
  const newZone: DeliveryZone = {
    id: `zone-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    neighborhood,
    deliveryFee: Number(deliveryFee),
    estimatedMinutes: Number(estimatedMinutes || 30),
    active: true,
  };

  db.deliveryZones.push(newZone);
  saveDB(db);
  res.status(201).json(newZone);
});

export default router;
