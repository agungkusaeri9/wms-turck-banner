import SelectLabel from '@/components/form/FormSelect'
import Button from '@/components/ui/button/Button'
import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Dropdown } from '@/components/ui/dropdown/Dropdown'

interface FilterFormData {
    status: string | null;
}

const FilterWorkOrder = ({
    filter,
    setFilter
}: {
    filter: {
        status: string | null
    },
    setFilter: (filter: {
        status: string | null,
    }) => void
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeFilters, setActiveFilters] = useState(0);
    const { register, handleSubmit, reset, setValue, watch } = useForm<FilterFormData>({
        defaultValues: {
            status: null
        }
    });


    const statuses = ([
        { label: "Pending", value: "pending" },
        { label: "Success", value: "success" },
        { label: "Failed", value: "failed" },
        { label: "Processing", value: "processing" },
        { label: "Rejected", value: "rejected" },
        { label: "finished", value: "finished" },
    ])

    // Watch form values to update active filters count
    const formValues = watch();
    useEffect(() => {
        let count = 0;
        if (formValues.status) count++;
        setActiveFilters(count);
    }, [formValues]);

    const onSubmit = (data: FilterFormData) => {
        setFilter({
            status: data.status
        });
        setIsOpen(false);
    };

    const handleReset = () => {
        reset();
        setFilter({
            status: null
        });
        setIsOpen(false);
    };

    const removeFilter = (type: keyof FilterFormData) => {
        setValue(type, type === 'status' ? '' : null);
        setFilter({
            ...filter,
            [type]: type === 'status' ? '' : null,
        });
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-2">
                {/* Active Filter Chips */}

                {filter.status && (
                    <div className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full dark:bg-gray-800">
                        <span>Status: {filter.status}</span>
                        <button
                            onClick={() => removeFilter('status')}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Filter Button */}
                <Button
                    onClick={() => setIsOpen(!isOpen)}
                    variant="secondary"
                    size="sm"
                    className="flex items-center gap-2 relative"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                        />
                    </svg>
                    Filter
                    {activeFilters > 0 && (
                        <span className="absolute -top-2 -right-2 flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-blue-500 rounded-full">
                            {activeFilters}
                        </span>
                    )}
                </Button>
            </div>

            <Dropdown
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                className="w-[400px] p-4 shadow-lg"
            >
                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Filter Options</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Select your filter criteria</p>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-4">
                        <SelectLabel
                            label="Status"
                            name="status"
                            register={register("status")}
                            options={statuses}
                            placeholder="Select Status"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-4 border-t">
                        <Button
                            type="button"
                            onClick={handleReset}
                            variant="outline"
                            size="sm"
                        >
                            Reset
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                        >
                            Apply Filter
                        </Button>
                    </div>
                </form>
            </Dropdown>
        </div>
    )
}

export default FilterWorkOrder
