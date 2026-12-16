import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CargaArchivosComponent } from '../submodulos/cargaarchivos/componentes/cargaArchivos.component';
import { ChequesDepositadosFinancoopComponent } from '../submodulos/chequesdepositadosfinancoop/componentes/chequesDepositadosFinancoop.component';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
    selector: 'app-cheques-dep-consulta',
    templateUrl: 'chequesDepositadosConsulta.html',
    standalone: true,
    imports: [SharedModule, ChequesDepositadosFinancoopComponent, CargaArchivosComponent],
})
export class ChequesDepositadosConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcoincidencias: SelectItem[] = [{ label: '...', value: null }];
    public lbancos: SelectItem[] = [{ label: '...', value: null }];
    public editacheck = false;
    public editaoendientes = false;
    public activaeditarpendientes = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajLocales', 'CHEQUESCONSULTA', false, false);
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
    }

    actualizar() {
        super.actualizar();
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

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqMantenimiento.cmodulo = null;
        this.rqMantenimiento.ctransaccion = null;
        this.crearDtoConsulta();
        super.consultar();
        if (this.editaoendientes) {
            this.activaeditarpendientes = true;

        } else {
            this.activaeditarpendientes = false;
        }
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TcajBanco', 'nombre', 'nbanco', 'to_char(i.pk) = t.rutatransito');
        consulta.addSubquery('TcajCodigoCoincidenciasCheques', 'nombre', 'ncodigocoincidencia', 'i.pk=t.ccoincidencia');
        consulta.addSubquery('TcajCausalDevolucion', 'nombre', 'ncausaldevolucion', 'i.pk=t.causaldevolucion');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        if (!this.estaVacio(this.mcampos.sconciliacion)) {
            this.mfiltrosesp.ccoincidencia = ' in (' + this.mcampos.sconciliacion + ')';
        } else {
            this.mfiltrosesp.ccoincidencia = null;
        }
        this.mfiltrosesp.fcontable = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return false;
        }
        if (this.estaVacio(this.mcampos.confirmados) && this.estaVacio(this.mcampos.devueltos) && this.estaVacio(this.mcampos.pendientes) && this.estaVacio(this.mcampos.todos)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return false;
        }
        if (this.mcampos.confirmados === false || this.mcampos.devueltos === false || this.mcampos.pendientes === false || this.mcampos.todos === false) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return false;
        }
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.cmodulo = 4;
        this.rqMantenimiento.ctransaccion = 106;
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.enproceso = false;
            this.consultar();
        }

    }

    public manejaConfirmados(event: any) {
        if (event.checked) {
            this.mfiltrosesp.ccoincidencia = this.mcampos.sconciliacion;
            delete this.mfiltros.devuelto;
            this.mcampos.sconciliacion = null;
            this.mfiltros.confirmado = 1;
            this.mcampos.devueltos = null;
            this.mcampos.pendientes = null;
            this.mcampos.todos = null;
            this.editaoendientes = false;
            return;
        } else {
            this.mfiltros.confirmado = null;
        }
    }
    public manejaDevueltos(event: any) {
        if (event.checked) {
            delete this.mfiltros.confirmado;
            this.mcampos.sconciliacion = null;
            this.mfiltrosesp.ccoincidencia = this.mcampos.sconciliacion;
            this.mfiltros.devuelto = 1;
            this.mcampos.confirmados = null;
            this.mcampos.pendientes = null;
            this.mcampos.todos = null;
            this.editaoendientes = false;
            return;
        } else {
            this.mfiltros.devuelto = null;
        }
    }
    public manejaPendientes(event: any) {
        if (event.checked) {
            delete this.mfiltros.devuelto;
            delete this.mfiltros.confirmado;
            this.mcampos.confirmados = null;
            this.mcampos.devueltos = null;
            this.mcampos.todos = null;
            this.mcampos.sconciliacion = 0;
            this.mfiltrosesp.ccoincidencia = ' in(0)';
            this.editaoendientes = true;
            return;
        } else {
            delete this.mcampos.sconciliacion;
            this.mfiltrosesp.ccoincidencia = null;
            this.editaoendientes = false;
        }
    }
    public manejaTodos(event: any) {
        if (event.checked) {
            delete this.mfiltros.confirmado;
            delete this.mfiltrosesp.ccoincidencia;
            delete this.mfiltros.devuelto;
            this.mcampos.confirmados = null;
            this.mcampos.devueltos = null;
            this.mcampos.pendientes = null;
            this.editaoendientes = false;
            this.mcampos.sconciliacion = null;
            return;
        } else {
            this.mfiltrosesp.ccoincidencia = null;
        }
    }

    public filtrarBanco() {
        if (!this.estaVacio(this.mcampos.cbanco)) {
            this.mfiltrosesp.rutatransito = ' in (' + this.mcampos.cbanco + ')';
        } else {
            this.mfiltrosesp.rutatransito = null;
        }
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const ccoincidencias = super.crearConsulta('TcajCodigoCoincidenciasCheques', 'Y', 't.pk', {}, {});
        ccoincidencias.cantidad = 100;
        this.addConsultaCatalogos('CODIGOPAGO', ccoincidencias, this.lcoincidencias, super.llenaListaCatalogo, 'pk');

        const cbancos = super.crearConsulta('TcajBanco', 'Y', 't.pk', {}, {});
        cbancos.cantidad = 100;
        this.addConsultaCatalogos('CODIGOBANCO', cbancos, this.lbancos, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }


}
