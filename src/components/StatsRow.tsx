import type { ProjectStats } from '../utils/projectStats';

interface Props {
    stats: ProjectStats;
}

const StatsRow = ({ stats }: Props) => {
    const tiles = [
        { label: 'Projects', value: String(stats.projects), tone: 'violet' },
        { label: 'Total tasks', value: String(stats.tasks), tone: 'blue' },
        { label: 'Completed', value: String(stats.completed), tone: 'green' },
        { label: 'Progress', value: `${stats.progress}%`, tone: 'orange' },
    ];
    return (
        <section className="stats">
            {tiles.map((t) => (
                <div className={`stat stat-${t.tone}`} key={t.label}>
                    <span className="stat-label">{t.label}</span>
                    <span className="stat-value">{t.value}</span>
                </div>
            ))}
        </section>
    );
};

export default StatsRow;
