import { Router } from 'express';
import { getAllContacts, getContactById, addContact, updateContact, removeContact } from '../controllers/contactController.js';
import { registerUser, loginUser } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

/** * @openapi
 * /register:
 *   post:
 *     description: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               mdp:
 *                 type: string
 *     responses:
 *       '201':
 *         description: Returns the registered user
 */ 
router.post('/register', async (req, res) => {
    try {
        await registerUser(req, res);
    } catch (err) {
        res.status(500).json({ success: false, message: "Error registering user " + err });
    }
});

/** * @openapi
 * /login:
 *   post:
 *     description: Login a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               mdp:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Returns a JWT token if login is successful
 */ 
router.post('/login', async (req, res) => {
    try {
        await loginUser(req, res);
    } catch (err) {
        res.status(500).json({ success: false, message: "Error logging in user " + err });
    }
});

router.get('/', function (req, res) {
    res.status(200).json({
        status: 'API is Working',
        message: 'Welcome!',
    });
});

/** * @openapi
 * /contacts:
 *   get:
 *     description: Get all contacts requiring authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Returns a list of all contacts requiring authentication
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   age:
 *                     type: number
 *                   __v:
 *                     type: integer
 */ 
router.get('/contacts',authenticateToken ,async (req, res) => {
    try {
        const contacts = await getAllContacts();
        res.status(200).json(contacts);
    } catch (err) {
        res.status(500).json({ success: false, message: "Error retrieving contacts " + err });
    }
});

/**
 * @openapi
 * /contacts/{id}:
 *   get:
 *     description: Get contact by Id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The contact's unique identifier.
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Returns the contact with the specified ID
 */
router.get('/contacts/:id', authenticateToken ,async (req, res) => {
    const { id } = req.params;
    try {
        const contact = await getContactById(id);
        if (contact.success) {
            res.status(200).json(contact);
        } else {
            res.status(404).json(contact);
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error retrieving contact " + err });
    }
});

/**
 * @openapi
 * /contacts:
 *   post:
 *     description: Add a new contact
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *     responses:
 *       '201':
 *         description: Returns the added contact
 */ 
router.post('/contacts', authenticateToken ,async (req, res) => {
    const infos = req.body;
    try {
        const newContact = await addContact(infos);
        if (newContact.success) {
            res.status(201).json({ success: true, data: newContact.data });
        } else {
            res.status(400).json(newContact);
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error adding contact " + err });
    }
});

/** * @openapi
 * /contacts/{id}:
 *   put:
 *     description: Update an existing contact
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The contact's unique identifier.
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *     responses:
 *       '200':
 *         description: Returns the updated contact
 */
router.put('/contacts/:id', authenticateToken ,async (req, res) => {
    const { id } = req.params;
    const { name, age } = req.body;
    try {
        const updatedContact = await updateContact(id, name, age);
        if (updatedContact.success) {
            res.status(200).json(updatedContact);
        } else {
            res.status(404).json(updatedContact);
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error updating contact " + err });
    }
});

/** * @openapi
 * /contacts/{id}:
 *   delete:
 *     description: Remove an existing contact
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The contact's unique identifier.
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Returns a success message if the contact was removed successfully
 */
router.delete('/contacts/:id',authenticateToken , async (req, res) => {
    const { id } = req.params;
    try {
        const removedContact = await removeContact(id);
        if (removedContact.success) {
            res.status(200).json(removedContact);
        } else {
            res.status(404).json(removedContact);
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Error removing contact " + err });
    }
}); 

export default router;
    