'use client'

import { Button } from '@/components/ui/button'

type Props = {
    characters: string[]
    disabled?: boolean
    onInsert: (character: string) => void
}

export default function SpecialCharactersBar({
    characters,
    disabled = false,
    onInsert,
}: Props) {
    if (characters.length === 0) {
        return
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">
                Quick insert:
            </span>
            {characters.map((character) => (
                <Button
                    key={character}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => onInsert(character)}
                    className="h-8 min-w-[2.2rem] px-2.5 text-sm font-medium"
                >
                    {character}
                </Button>
            ))}
        </div>
    )
}
