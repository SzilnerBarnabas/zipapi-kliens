export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center rounded-md border border-transparent bg-brand-deep px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-200 ease-in-out hover:-translate-y-0.5 hover:bg-brand-deep/90 focus:bg-brand-deep/90 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-offset-2 active:translate-y-0 motion-reduce:transform-none ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
