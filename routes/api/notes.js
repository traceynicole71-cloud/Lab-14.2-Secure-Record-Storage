const router = require('express').Router();
const { Note } = require('../../models');
const { authMiddleware } = require('../../utils/auth');
 
// Apply authMiddleware to all routes in this file
router.use(authMiddleware);
 
// GET /api/notes - Get all notes for the logged-in user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id });
    res.json(notes);
  } catch (err) {
    res.status(500).json(err);
  }
});
 
// POST /api/notes - Create a new note
router.post('/', async (req, res) => {
  try {
    const note = await Note.create({
        title: req.body.title,
        content: req.body.content,
        user: req.user._id
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json(err);
  }
});
 
// PUT /api/notes/:id - Update a note
router.put('/:id', async (req, res) => {
  try {
    //find note by ID first
    const note = await Note.findById(req.params.id);
    //check if it exists
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }
    //authorization check using Mongoose .equals() method
    if (!note.user.equals(req.user._id)) {
        return res.status(403).json({ message: 'User is not authorized to update this note.'});
    }
    //if authorized, proceed with update
    note.title = req.body.title || note.title;
    note.content = req.body.content || note.content;
    const updatedNote = await note.save();

    res.json(updatedNote);
  } catch (err) {
    res.status(500).json(err);
  }
});
 
// DELETE /api/notes/:id - Delete a note
router.delete('/:id', async (req, res) => {
  try {
  //find note by ID first
    const note = await Note.findById(req.params.id);
    //check if it exists
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }
    //authorization check using Mongoose .equal() method
    if (!note.user.equals(req.user._id)) {
        return res.status(403).json({ message: 'User is not authorized to delete this note.' });
    }
    //if authorized, procedd with deletion
    res.json({ message: 'Note deleted!' });
  } catch (err) {
    res.status(500).json(err);
  }
});
 
module.exports = router;