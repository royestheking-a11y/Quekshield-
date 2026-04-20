const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Report = require('../models/Report');
const FamilyMember = require('../models/FamilyMember');
const EmergencyContact = require('../models/EmergencyContact');

// --- Reports (Public) ---
router.get('/reports', async (req, res) => {
  try {
    const reports = await Report.find().sort({ time: -1 }).limit(50);
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Auth Middleware
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

router.post('/reports', auth, async (req, res) => {
  try {
    const report = new Report({ ...req.body, userId: req.user.id });
    await report.save();
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Family Members ---
router.get('/family', auth, async (req, res) => {
  try {
    const members = await FamilyMember.find({ userId: req.user.id });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/family', auth, async (req, res) => {
  try {
    const member = new FamilyMember({ ...req.body, userId: req.user.id });
    await member.save();
    res.status(201).json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/family/:id', auth, async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/family/:id', auth, async (req, res) => {
  try {
    await FamilyMember.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Member deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Emergency Contacts ---
router.get('/contacts', auth, async (req, res) => {
  try {
    const contacts = await EmergencyContact.find({ userId: req.user.id });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/contacts', auth, async (req, res) => {
  try {
    const contact = new EmergencyContact({ ...req.body, userId: req.user.id });
    await contact.save();
    res.status(201).json(contact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/contacts/:id', auth, async (req, res) => {
  try {
    await EmergencyContact.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
