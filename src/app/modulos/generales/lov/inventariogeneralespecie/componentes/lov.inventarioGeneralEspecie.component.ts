import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-rango-especie',
    templateUrl: 'lov.inventarioGeneralEspecie.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovInventarioGeneralEspecieComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    public ctipoespecie;
    public cespecierango = 0;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieRango', 'TGENESPECIERANGO', false, true);
        // this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.mfiltros.pk_ctipoespecie = this.ctipoespecie;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cespecierango', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        this.displayLov = false;
    }

    // consultar() {
    //     this.crearDtoConsulta();
    //     super.consultar();
    // }

    // public crearDtoConsulta() {
    //     this.fijarFiltrosConsulta();
    //     const consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorinicial', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    //     consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');

    //     consulta.cantidad = 30;
    //     this.addConsulta(consulta);
    //     return consulta;
    // }
    showDialog(ctipoespecie: any) {
        this.ctipoespecie = ctipoespecie;
        this.displayLov = true;
    }


}
