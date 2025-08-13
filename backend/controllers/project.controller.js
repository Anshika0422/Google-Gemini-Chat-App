import projectModel from '../models/project.model.js';
import * as projectService from '../services/project.service.js';
import userModel from '../models/user.model.js';
import { validationResult } from 'express-validator';

export const createProject = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, description } = req.body;
    const loggedInUser = await userModel.findOne({ email: req.user.email });
    const userId = loggedInUser._id;

    const newProject = await projectService.createProject({ name, description, userId });

    res.status(201).json({ project: newProject });

    } catch (error) {
        console.log(error);
        res.status(400).send(error.message);
    }
}

export const getAllProject = async (req, res) => {
    try {
        const loggedInUser = await userModel.findOne({ email: req.user.email });

        const allUserProjects = await projectService.getAllProjectByUserId({ userId: loggedInUser._id })

        return res.status(200).json({ projects: allUserProjects });

    } catch (error) {
        console.log(error);
        res.status(400).json({ message: error.message });
}
}

export const addUserToProject = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {

        const { projectId, users } = req.body;
        
        const loggedInUser = await userModel.findOne({ email: req.user.email });

        const project = await projectService.addUsersToProject({
            projectId,
            users,
            userId: loggedInUser._id
        });

        return res.status(200).json({ project });
        
    } catch (error) {
        console.log(error);
        res.status(400).json({ message: error.message });
    }
}

export const getProjectById = async (req, res) => {

    const { projectId } = req.params;

    try {
        const project = await projectService.getProjectById({ projectId });

        return res.status(200).json({ project });
    } catch (error) {
        console.log(error);
        res.status(400).json({ message: error.message });
    }
}

export const updateFileTree = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {

        const { projectId, fileTree } = req.body;

        const project = await projectService.updateFileTree({
            projectId,
            fileTree
        })

        return res.status(200).json({
            project
        })

    } catch (err) {
        console.log(err)
        res.status(400).json({ error: err.message })
    }
}

export const deleteProject = async (req, res) => {
    try {
        const { projectId } = req.params;

        const loggedInUser = await userModel.findOne({ email: req.user.email });

        // Optional: check if the logged-in user is the owner
        const project = await projectModel.findById(projectId);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Optional: Ensure only owner can delete
        if (!project.users.includes(loggedInUser._id)) {
            return res.status(403).json({ message: 'Not authorized to delete this project' });
        }

        await projectModel.findByIdAndDelete(projectId);

        return res.status(200).json({ message: 'Project deleted successfully' });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}


