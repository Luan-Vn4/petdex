import type { ReactNode } from 'react'
import dexMascot from '../assets/dex.jpg'
import { SPECIES_LABEL } from '../domain/constants'
import type { CardField, Pet } from '../domain/types'
import { formatAge, formatDate, formatPetCode } from '../lib/format'
import '../styles/petCard.css'

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function PetIdCard({ pet }: { pet: Pet }) {
  const isShown = (field: CardField) => pet.shownFields.includes(field)

  return (
    <article className="id-card" aria-label={`Cartão de identidade de ${pet.name}`}>
      <div className="id-card__body">
        <img className="id-card__stamp" src={dexMascot} alt="Selo Petdex" />

        <div className="id-card__identity">
          <img className="id-card__photo" src={pet.photoUrl || dexMascot} alt="" />
          <div>
            <h2>{isShown('name') ? pet.name : 'Pet'}</h2>
            <p className="id-card__species">{SPECIES_LABEL[pet.species]}</p>
            <dl>
              {isShown('breed') && <Detail label="Raça">{pet.breed}</Detail>}
              {isShown('age') && <Detail label="Idade">{formatAge(pet)}</Detail>}
            </dl>
          </div>
        </div>

        <dl>
          {isShown('owners') && pet.owners.length > 0 && (
            <Detail label="Donos">{pet.owners.join(', ')}</Detail>
          )}
          {isShown('vaccines') && (
            <Detail label="Vacinas em dia">
              {pet.vaccines.length > 0
                ? pet.vaccines.map((vaccine) => (
                    <span key={vaccine} className="id-card__vaccine">
                      {vaccine}
                    </span>
                  ))
                : 'Nenhuma marcada'}
            </Detail>
          )}
        </dl>
      </div>

      <footer className="id-card__footer">
        <span>{formatPetCode(pet)}</span>
        <span>Emitido em {formatDate(pet.issuedAt)}</span>
      </footer>
    </article>
  )
}
