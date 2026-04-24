import './Loader.css';

const Loader = () => {
    return (
        <div className="loader-wrapper">
            <div className="loader" />
            <p className="loader-text">Выполняется анализ документа...</p>
        </div>
    );
};

export default Loader;