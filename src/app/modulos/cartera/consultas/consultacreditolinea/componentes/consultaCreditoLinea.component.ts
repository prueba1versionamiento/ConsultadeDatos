import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-consulta-operacion',
    templateUrl: 'consultaCreditoLinea.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class ConsultaCreditoLineaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    private mapEntity: string = 'com.flip.base.bcartera.soli.TcarSolicitudLinea'

    public lestadosEtapa: SelectItem[] = [
        { label: '...', value: '' },
        { label: 'Simulación', value: null },
        { label: 'Firma Documentos', value: 2 },
        { label: 'Desembolso', value: 3 }
    ];

    public lestadosEstadus: SelectItem[] = [
        { label: '...', value: null },
        { label: 'INGRESADO', value: 'ING' },
        { label: 'PROGRESO', value: 'PRO' },
        { label: 'FINALIZADO', value: 'FIN' },
        { label: 'ANULADO', value: 'ANU' }
    ];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarPreAprobados', 'PREAPROBADOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.changeEtapa({ value: '' })
    }

    crearNuevo() { }

    actualizar() { }

    eliminar() { }

    cancelar() { }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpreaprobacion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);

        if (this.mcampos.cetapa !== null && this.mcampos.cetapa !== '') { // se consulta solo en etapas 2 y 3
            consulta.addSubquery('TcarSolicitudLinea', 'pk.csolicitud', 'csolicitud', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'coperacion', 'coperacion', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'cpreaprobacion', 'cpreaprobacion', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'estatus', 'estatus', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'ctiposolicitud', 'ctiposolicitud', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'cetapa', 'cetapa', 'i.cpreaprobacion=t.pk.cpreaprobacion');
            consulta.addSubquery('TcarSolicitudLinea', 'fsolicitud', 'fsolicitud', 'i.cpreaprobacion=t.pk.cpreaprobacion');
        }

        if (this.mcampos.cetapa == null) {
            consulta.addFiltroEspecial(`not exists (select cpreaprobacion from ${this.mapEntity} where t.pk.cpreaprobacion = cpreaprobacion )`, '')
        }

        if (this.mcampos.cetapa == 2 || this.mcampos.cetapa == 3) { //
            consulta.addFiltroEspecial(`t.pk.cpreaprobacion = (select cpreaprobacion from ${this.mapEntity} where cetapa= '${this.mcampos.cetapa}')`, '')
        }

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp.pk_cpreaprobacion = ` = (select cpreaprobacion from ${this.mapEntity} where fsolicitud= '${this.fechaToInteger(this.mcampos.fsolicitud)}')`
        if (this.mcampos.cetapa == null) { // elimino el filtro para buscar datos en simulacion. 
            delete this.mfiltrosesp.pk_cpreaprobacion
        }

    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.fsolicitud)) {
            this.mostrarMensajeError('FECHA REQUERIDA');
            return false;
        }
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod != 'OK') {
            return;
        }

    }

    grabar(): void {

    }

    public crearDtoMantenimiento() {

    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mfiltrosigual.identificacion = this.mcampos.identificacion;
        }
    }

    changeEtapa(e): void {
        const [etapa] = this.lestadosEtapa.filter(o => { return o.value === e.value })
        this.mcampos.cetapa = (etapa === undefined) ? '' : etapa.value;
    }

    ShowProcessEstado(etapa): string {
        const [e] = this.lestadosEtapa.filter(o => { return o.value === etapa })
        return (etapa === undefined) ? '' : e.label;
    }

}
