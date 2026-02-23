import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ title, subtitle, children }) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-brand-cloud to-white">
            <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-2">
                    <div className="hidden lg:block">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <ApplicationLogo className="h-12 w-12 fill-current text-brand-deep animate-float-soft" />
                            <span className="text-lg font-semibold tracking-tight text-brand-deep">
                                {import.meta.env.VITE_APP_NAME || 'Laravel'}
                            </span>
                        </Link>

                        <div className="mt-6 max-w-md text-sm leading-6 text-brand-deep/75">
                            Fast, simple access to the ZIP / county / town API.
                        </div>
                    </div>

                    <div className="w-full">
                        <div className="panel mx-auto w-full max-w-md overflow-hidden px-6 py-6 animate-fade-in-up sm:px-8">
                            <div className="flex items-center justify-between">
                                <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
                                    <ApplicationLogo className="h-10 w-10 fill-current text-brand-deep" />
                                    <span className="text-base font-semibold tracking-tight text-brand-deep">
                                        {import.meta.env.VITE_APP_NAME || 'Laravel'}
                                    </span>
                                </Link>
                            </div>

                            {(title || subtitle) && (
                                <div className="mt-6">
                                    {title && (
                                        <h1 className="text-xl font-semibold tracking-tight text-brand-deep">
                                            {title}
                                        </h1>
                                    )}
                                    {subtitle && (
                                        <p className="mt-2 text-sm text-brand-deep/70">{subtitle}</p>
                                    )}
                                </div>
                            )}

                            <div className={(title || subtitle) ? 'mt-6' : 'mt-4'}>
                                {children}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
