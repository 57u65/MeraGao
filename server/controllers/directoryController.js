const Directory = require("../models/Directory");

// Add Contact
const addContact = async (req, res) => {
    try {
        const contact = await Directory.create(req.body);

        res.status(201).json(contact);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getContacts = async (req, res) => {
    try {
        const contacts = await Directory.find();

        res.status(200).json(contacts);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    addContact,
    getContacts,
};