// const url = 'http://localhost:3000/api';
const url = 'https://system10x.btlz-api.ru/api';

export async function login<T>(email: string, password: string): Promise<T> {
    return fetch(`${url}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    })
        .then(async (res) => {
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Ошибка авторизации');
            }
            return res.json();
        });
}

export async function register<T>(email: string, name: string, password: string): Promise<T> {
    const res = await fetch(`${url}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, name, password }),
    });

    const json = await res.json();

    if (!res.ok) {
        const message =
            Array.isArray(json.message)
                ? json.message.join(', ')
                : json.message || `Ошибка ${res.status}`;

        throw new Error(message);
    }

    return json;
}

export async function logout<T>(): Promise<T> {
    const res = await fetch(`${url}/auth/logout`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });

    if (!res.ok) {
        throw new Error(`Error ${res.status}: ${res.statusText}`);
    }

    return res.json();
}


