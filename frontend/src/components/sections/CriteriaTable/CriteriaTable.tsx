import './CriteriaTable.css';
import type { CriterionResult } from '../../../types/analysis';

interface Props {
    criteria: CriterionResult[];
}

const CriteriaTable = ({ criteria }: Props) => {
    return (
        <div className="criteria-table-wrapper">
            <table className="criteria-table">
                <thead>
                <tr>
                    <th>№</th>
                    <th>Название критерия</th>
                    <th>Балл</th>
                    <th>Комментарий</th>
                </tr>
                </thead>

                <tbody>
                {criteria.map((criterion) => (
                    <tr key={criterion.id}>
                        <td>{criterion.id}</td>
                        <td>{criterion.name}</td>
                        <td>{criterion.score}</td>
                        <td>{criterion.comment}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default CriteriaTable;