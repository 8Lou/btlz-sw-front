const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function login<T>(email: string, password: string): Promise<T> {
    return fetch(`${API_URL}/auth/login`, {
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
    const res = await fetch(`${API_URL}/auth/register`, {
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
    const res = await fetch(`${API_URL}/auth/logout`, {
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

export async function createWorkspace<T>(data: { name: string; description?: string; image?: File }): Promise<T> {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.description) {
        formData.append('description', data.description);
    }
    if (data.image) {
        formData.append('image', data.image);
    }

    const res = await fetch(`${API_URL}/workspaces`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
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

export async function getWorkspaces<T>(): Promise<T> {
    const res = await fetch(`${API_URL}/workspaces`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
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

export async function getWorkspaceBySlug<T>(slug: string | Array<string>): Promise<T> {
    const res = await fetch(`${API_URL}/workspaces/${slug}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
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

export async function updateWorkspace<T>(slug: string | Array<string> | undefined, data: {
    name: string;
    description: string;
    image?: File
}): Promise<T> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.image) {
        formData.append('image', data.image);
    }

    const res = await fetch(`${API_URL}/workspaces/${slug}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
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

export async function deleteWorkspace<T>(slug: string): Promise<T> {
    const res = await fetch(`${API_URL}/workspaces/${slug}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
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

export async function updateWorkspaceImage<T>(slug: string, image: File): Promise<T> {
    const formData = new FormData();
    formData.append('image', image);

    const res = await fetch(`${API_URL}/workspaces/${slug}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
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

export async function uploadWorkspaceImage<T>(slug: string | Array<string> | undefined, image: File): Promise<T> {
    const formData = new FormData();
    formData.append('image', image);

    const res = await fetch(`${API_URL}/workspaces/${slug}/image`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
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

export const verifyEmail = async <T>(token: string): Promise<T> => {
    const response = await fetch(`${API_URL}/auth/verify-email`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Ошибка при подтверждении email');
    }

    return response.json();
};

export const requestPasswordReset = async <T>(email: string): Promise<T> => {
    const response = await fetch(`${API_URL}/auth/request-password-reset`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Ошибка при запросе восстановления пароля');
    }

    return response.json();
};

export const resetPassword = async <T>(token: string, password: string): Promise<T> => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Ошибка при сбросе пароля');
    }

    return response.json();
};

export async function addWbCabinetToken(token: string, workspaceSlug: string | Array<string> | undefined) {
    const res = await fetch(`${API_URL}/wb-cabinet/add-token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ token, workspaceSlug })
    });
    if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message || 'Ошибка при добавлении токена');
    }
    return res.json();
}

export async function deleteWbCabinetToken(sid: string) {
    const res = await fetch(`${API_URL}/wb-cabinet/${sid}/token`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    });
    if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message || 'Ошибка при удалении токена');
    }
    return res.json();
}

export async function importUnitData(
  workspaceSlug: string,
  sid: string,
  date: string,
  headers: string[],
  rows: Record<string, string | number | null>[]
) {
  const res = await fetch(
    `${API_URL}/wb-unit-input/bulk?workspaceSlug=${workspaceSlug}&sid=${sid}&date=${date}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ headers, rows }),
    }
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка импорта');
  }
  return json;
}

export async function getUnitData<T>(workspaceSlug: string): Promise<T> {
    const res = await fetch(`${API_URL}/wb-unit?workspaceSlug=${workspaceSlug}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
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

export type DeleteUnitSingle = {
    workspaceSlug: string;
    sid: string;
    date: string;
    nmId: string;
};

export type DeleteUnitMany = {
    items: DeleteUnitSingle[];
};

export async function deleteUnitData<T>(body: DeleteUnitSingle | DeleteUnitMany): Promise<T> {
    const res = await fetch(`${API_URL}/wb-unit-input/single`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
        throw new Error(json.message || 'Ошибка удаления');
    }
    return json;
}

export type UnitInputPayload = {
  nm_id: number | string;
  sebes_rub: number | string;
  tax_type: string;
  tax: number | string;
  vat_perc: number | string;
  [key: string]: string | number | undefined;
};

export async function addUnitData(
  workspaceSlug: string,
  sid: string,
  date: string,
  data: UnitInputPayload
): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/wb-unit-input/single?workspaceSlug=${workspaceSlug}&sid=${sid}&date=${date}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка добавления товара');
  }
  return json;
}

export type PatchUnitInputPayload = {
  sid: string;
  workspaceSlug: string;
  date: string;
  nmId: string | number;
  field: string; // camelCase
  value: string | number;
};

export async function patchUnitInput(payload: PatchUnitInputPayload): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/wb-unit-input/single`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка обновления');
  }
  return json;
}