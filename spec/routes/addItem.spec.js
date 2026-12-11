const db = require('../../src/persistence');
const addItem = require('../../src/routes/addItem');
const {v4 : uuid} = require('uuid');

jest.mock('uuid', () => ({ v4: jest.fn() }));

jest.mock('../../src/persistence', () => ({
    removeItem: jest.fn(),
    storeItem: jest.fn(),
    getItem: jest.fn(),
}));

// Remet les compteurs d'appels des mocks à zéro avant chaque test
beforeEach(() => {
    jest.clearAllMocks();
});

test('enregistre une nouvelle tâche', async () => {
    const id = 'something-not-a-uuid';
    const name = 'A sample item';
    const req = { body: { name } };
    const res = { send: jest.fn() };

    uuid.mockReturnValue(id);

    await addItem(req, res);

    const expectedItem = { id, name, completed: false };

    expect(db.storeItem.mock.calls.length).toBe(1);
    expect(db.storeItem.mock.calls[0][0]).toEqual(expectedItem);
    expect(res.send.mock.calls[0].length).toBe(1);
    expect(res.send.mock.calls[0][0]).toEqual(expectedItem);
});

test('refuse une tâche avec un nom invalide', async () => {
    // Un nom vide doit être refusé par nomValide
    const req = { body: { name: '' } };
    // status renvoie res lui-même, pour que res.status(400).send(...) fonctionne
    const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
    };

    await addItem(req, res);

    // La réponse doit être une erreur 400
    expect(res.status.mock.calls.length).toBe(1);
    expect(res.status.mock.calls[0][0]).toBe(400);
    // Un message d'erreur doit être renvoyé
    expect(res.send.mock.calls.length).toBe(1);
    // La tâche ne doit pas être enregistrée
    expect(db.storeItem.mock.calls.length).toBe(0);
});