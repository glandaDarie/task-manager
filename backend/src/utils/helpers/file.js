import fs from 'fs/promises';

export async function readData(dataFilePath) {
    try {
        const data = await fs.readFile(dataFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return { users: [], tasks: [] };
        }
        throw error;
    }
}

export async function writeData(dataFilePath, data) {
    await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), 'utf8');
}