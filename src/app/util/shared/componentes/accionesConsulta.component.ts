import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ButtonModule } from 'primeng/button';

@Component({
    // tslint:disable-next-line:component-selector
    selector: 'acciones-consulta',
    templateUrl: 'accionesConsulta.html',
    standalone: true,
    imports: [ButtonModule, CommonModule]
})

export class AccionesConsultaComponent {

    @Input()
    componente: BaseComponent;

    @Input()
    consulta = true;

    @Input()
    anterior = true;

    @Input()
    siguiente = true;

    @Input()
    float = 'left';
}
