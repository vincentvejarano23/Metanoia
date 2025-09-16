import React, { useMemo } from 'react';
import type { ProcrastinationLog, Task } from '../types';
import { BrokenChainIcon } from './Icons';

interface ProcrastinationTrackerProps {
    procrastinationLog: ProcrastinationLog;
    tasks: Task[];
}

const ProcrastinationTracker: React.FC<ProcrastinationTrackerProps> = ({ procrastinationLog, tasks }) => {
    const sortedTasks = useMemo(() => {
        return Object.entries(procrastinationLog)
            .map(([taskId, dates]) => {
                const task = tasks.find(t => t.id === taskId);
                return {
                    task,
                    count: dates.length
                };
            })
            .filter(item => item.task && item.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3); // Show top 3
    }, [procrastinationLog, tasks]);

    return (
        <div>
            {sortedTasks.length > 0 ? (
                 <div className="space-y-2 text-sm">
                    {sortedTasks.map(({ task, count }) => task && (
                        <div key={task.id} className="flex items-center justify-between p-2 bg-zinc-100 dark:bg-zinc-900 rounded-md">
                            <span className="font-medium text-zinc-800 dark:text-gray-100">{task.text}</span>
                            <div className="flex items-center space-x-1 text-red-500 dark:text-red-400" title={`Pospuesto ${count} veces`}>
                                <BrokenChainIcon />
                                <span className="font-bold">{count}</span>
                            </div>
                        </div>
                    ))}
                 </div>
            ) : (
                <p className="text-center text-sm text-zinc-500 dark:text-gray-400 py-4">No se han detectado patrones. ¡Sigue así!</p>
            )}
        </div>
    );
};

export default ProcrastinationTracker;