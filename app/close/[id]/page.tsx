'use client';

import { useEffect, useState } from 'react';
import { closeDoorGlobal } from '@/lib/firebase';
import { useParams } from 'next/navigation';

export default function CloseDoorPage() {
    const params = useParams();
    const id = Number(params.id);
    const [status, setStatus] = useState('Closing...');

    useEffect(() => {
        if (!isNaN(id)) {
            closeDoorGlobal(id).then(() => {
                setStatus(`Door ${id} closed successfully.`);
            }).catch(() => {
                setStatus('Error closing door.');
            });
        } else {
            setStatus('Invalid Door ID');
        }
    }, [id]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="p-8 border border-gray-700 rounded-lg bg-gray-800">
                <h1 className="text-xl font-bold mb-4">Admin Action</h1>
                <p>{status}</p>
                <a href="/" className="block mt-4 text-blue-400 hover:underline">Back to Calendar</a>
            </div>
        </div>
    );
}
