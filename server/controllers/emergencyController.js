const { get } = require("mongoose");
const Emergency = require("../models/emergency");

// Add Emergency Contact
const addEmergencyContact = async (req, res) => {
    try {
        const contact = await Emergency.create(req.body);

        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getEmergencyContacts = async (req, res) => {
    try {
        const contacts = await Emergency.find();

        res.status(200).json(contacts);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    addEmergencyContact,
    getEmergencyContacts,
};