"use client"

import React, { use } from "react"
import { accountsData } from "../../../../components/modules/dashboard/AccountsComponent/AccountsDemoData"
import AccountDetailsComponent from "../../../../components/modules/dashboard/AccountsComponent/AccountDetails/AccountDetailsComponent"
import { notFound } from "next/navigation"

interface AccountPageProps {
    params: Promise<{ id: string }>;
}

const AccountDetailsPage = ({ params }: AccountPageProps) => {
    const resolvedParams = use(params)
    const account = accountsData.find(a => a.id === resolvedParams.id)

    if (!account) {
        notFound()
    }

    return <AccountDetailsComponent account={account} />
}

export default AccountDetailsPage