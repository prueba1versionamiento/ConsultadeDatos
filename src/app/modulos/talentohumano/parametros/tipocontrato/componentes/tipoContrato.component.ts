import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-tipocontrato',
    templateUrl: 'tipoContrato.html',
    standalone: true,
    imports: [SharedModule]
})
export class TipoContratoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public ljornadas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuTipoContrato', 'TIPOCONTRATO', false);

        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizar() {
        if (this.calcularPorcentaje()) {
            super.actualizar();
        }
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TthuJornada', 'nombre', 'njornada', 't.pk.ccompania=i.pk.ccompania and t.cjornada=i.pk.cjornada');
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosJornada: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
        const consJornada = super.crearConsulta('TthuJornada', 'Y', 't.nombre', null, null, mfiltrosJornada);
        consJornada.cantidad = 20;
        this.addConsultaCatalogos('JORNADAS', consJornada, this.ljornadas, super.llenaListaCatalogo, 'pk.cjornada');

        this.ejecutarConsultaCatalogos();
    }

    public calcularPorcentaje(): boolean {
        let valido = false;
        if (this.estaVacio(this.registro.porcentaje)) {
            this.mostrarMensajeError('PORCENTAJE DE CONDONACIÓN REQUERIDO');
            return valido;
        }
        if (this.registro.porcentaje > 100) {
            this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MENOR O IGUAL A 100');
            return valido;
        }
        if (this.registro.porcentaje < 0.01) {
            this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MAYOR O IGUAL A 0.01');
            return valido;
        }
        return true;

    }

}
