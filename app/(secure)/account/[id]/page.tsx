"use client"

import React, { use } from "react"
import AccountDetailsComponent from "@/components/modules/dashboard/AccountsComponent/AccountDetails/AccountDetailsComponent"
import { getAccount } from "@/lib/account/api"
import { useAsyncData } from "@/hooks/useAsyncData"
import { toast } from "sonner"

interface AccountPageProps {
    params: Promise<{ id: string }>;
}

const AccountDetailsPage = ({ params }: AccountPageProps) => {
    const resolvedParams = use(params)

    const { data: account, loading, refetch } = useAsyncData(
        () => getAccount(resolvedParams.id),
        resolvedParams.id,
        (err) => toast.error(err instanceof Error ? err.message : "Failed to load account")
    )

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-muted-foreground text-sm">
                Loading account...
            </div>
        )
    }

    if (!account) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-2">
                <p className="text-lg font-bold text-foreground dark:text-white">Account not found</p>
                <p className="text-sm text-muted-foreground">It may have been deleted or you may not have access.</p>
            </div>
        )
    }

    return <AccountDetailsComponent account={account} onAccountUpdated={refetch} />
}

export default AccountDetailsPage
