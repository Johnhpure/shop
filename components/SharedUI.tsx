
import React, { PropsWithChildren, ReactNode } from 'react';
import { XCircleIcon } from './Icons';

type ButtonProps = {
    onClick?: () => void;
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'danger';
    className?: string;
    disabled?: boolean;
    // FIX: Added 'type' prop to be passed to the underlying button element.
    type?: 'button' | 'submit' | 'reset';
    // FIX: Added 'size' prop for different button sizes.
    size?: 'sm' | 'md';
};

export const Button: React.FC<ButtonProps> = ({ onClick, children, variant = 'primary', className = '', disabled = false, type = 'button', size = 'md' }) => {
    // FIX: Extracted core classes and created size-specific classes.
    const coreClasses = 'rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';
    const variantClasses = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
        secondary: 'bg-slate-200 text-slate-800 hover:bg-slate-300 focus:ring-slate-400',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    };
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
    }
    const disabledClasses = 'disabled:opacity-50 disabled:cursor-not-allowed';

    return (
        <button
            // FIX: Passed down the 'type' prop.
            type={type}
            onClick={onClick}
            disabled={disabled}
            // FIX: Applied core, size, variant, and disabled classes.
            className={`${coreClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabledClasses} ${className}`}
        >
            {children}
        </button>
    );
};


type InputProps = {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    type?: string;
    className?: string;
    disabled?: boolean;
    icon?: ReactNode;
    // FIX: Added 'name' prop to be passed to the underlying input element.
    name?: string;
};

export const Input: React.FC<InputProps> = ({ value, onChange, placeholder, type = 'text', className = '', disabled = false, icon, name }) => {
    return (
        <div className="relative">
            {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">{icon}</div>}
            <input
                type={type}
                // FIX: Passed down the 'name' prop.
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${icon ? 'pl-10' : ''} ${className}`}
            />
        </div>
    );
};


type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
};

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'sm:max-w-sm',
        md: 'sm:max-w-md',
        lg: 'sm:max-w-lg',
        xl: 'sm:max-w-xl',
        '2xl': 'sm:max-w-2xl',
        '3xl': 'sm:max-w-3xl',
        '4xl': 'sm:max-w-4xl',
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className={`relative bg-white rounded-lg shadow-xl w-full mx-4 ${sizeClasses[size]}`} onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <XCircleIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">{children}</div>
                {footer && <div className="flex justify-end items-center p-4 border-t bg-slate-50 rounded-b-lg space-x-2">{footer}</div>}
            </div>
        </div>
    );
};

export const Table: React.FC<PropsWithChildren<{ headers: ReactNode[] }>> = ({ headers, children }) => {
    return (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index} scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {children}
                </tbody>
            </table>
        </div>
    );
};


type TabsProps = {
    tabs: { name: string; count?: number }[];
    activeTab: string;
    onTabClick: (tabName: string) => void;
};

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabClick }) => {
    return (
        <div>
            <div className="sm:hidden">
                <select
                    id="tabs"
                    name="tabs"
                    className="block w-full focus:ring-blue-500 focus:border-blue-500 border-slate-300 rounded-md"
                    value={activeTab}
                    onChange={(e) => onTabClick(e.target.value)}
                >
                    {tabs.map((tab) => (
                        <option key={tab.name}>{tab.name}</option>
                    ))}
                </select>
            </div>
            <div className="hidden sm:block">
                <div className="border-b border-slate-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.name}
                                onClick={() => onTabClick(tab.name)}
                                className={`${
                                    activeTab === tab.name
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                            >
                                {tab.name}
                                {tab.count !== undefined && (
                                    <span className={`${
                                        activeTab === tab.name ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-900'
                                    } hidden ml-3 py-0.5 px-2.5 rounded-full text-xs font-medium md:inline-block`}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
        </div>
    );
};


type CardProps = {
    className?: string;
};
export const Card: React.FC<PropsWithChildren<CardProps>> = ({ children, className }) => (
    <div className={`bg-white shadow rounded-lg ${className}`}>
        {children}
    </div>
);

export const CardHeader: React.FC<PropsWithChildren<{ title: string, actions?: ReactNode }>> = ({ title, children, actions }) => (
    <div className="px-4 py-5 sm:px-6 border-b border-slate-200">
        <div className="flex justify-between items-center">
            <div>
                <h3 className="text-lg leading-6 font-medium text-slate-900">{title}</h3>
                {/* FIX: Changed wrapper from <p> to <div> to allow complex children. */}
                {children && <div className="mt-1 max-w-2xl text-sm text-slate-500">{children}</div>}
            </div>
            {actions && <div className="ml-4">{actions}</div>}
        </div>
    </div>
);

export const CardBody: React.FC<PropsWithChildren<CardProps>> = ({ children, className }) => (
    <div className={`p-4 sm:p-6 ${className}`}>
        {children}
    </div>
);


type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
};

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <nav className="bg-white px-4 py-3 flex items-center justify-between border-t border-slate-200 sm:px-6 mt-4 rounded-b-lg">
            <div className="flex-1 flex justify-between sm:justify-end">
                <Button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    variant="secondary"
                >
                    上一页
                </Button>
                <div className="hidden sm:flex items-center mx-4">
                    <span className="text-sm text-slate-700">
                        第 <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span> 页
                    </span>
                </div>
                <Button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    variant="secondary"
                    className="ml-3"
                >
                    下一页
                </Button>
            </div>
        </nav>
    );
};

export const Spinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
)
