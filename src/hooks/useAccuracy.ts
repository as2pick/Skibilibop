import { getLastPoint, onChange, openSession } from "@/db";
import { useEffect, useState } from "react";

export function useAccuracy() {
    const [accuracy, setAccuracy] = useState<number | null>(null);

    useEffect(() => {
        const update = () => {
            const session = openSession();
            if (!session) {
                setAccuracy(null);
                return;
            }

            const point = getLastPoint(session.id);
            setAccuracy(point?.accuracy ?? null);
        };

        update();

        return onChange(update);
    }, []);

    return accuracy;
}
