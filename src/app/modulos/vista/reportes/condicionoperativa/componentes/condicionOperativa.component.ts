import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AfterViewInit } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-condicion-operativa',
    templateUrl: 'condicionOperativa.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class CondicionOperativaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    public lcconceptocondicionoperativa: SelectItem[] = [{ label: '...', value: null }];

    public lcondicionoperativa: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lsucursales2: SelectItem[] = [];
    public lSucursalesOriginal: SelectItem[] = [];
    public lSucursales2Original: SelectItem[] = [];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public todasLasSucursales = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'condicionOperativa', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }


    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);
        this.encerarConsultaCatalogos();

        const consultaCondicion = super.crearConsulta('TvisCondicionOperativa', 'Y', 't.nombre', null, null, null);
        consultaCondicion.cantidad = 10;
        this.addConsultaCatalogos('CONICIONOPERATIVA', consultaCondicion, this.lcondicionoperativa, this.llenaListaCatalogo, 'pk');

        if (!this.estaVacio(this.mcampos.condicionoperativa)) {
            let mfiltro = {
                pk_ccondicionoperativa: this.mcampos.condicionoperativa
            }
            const consultaConcepto = super.crearConsulta('TvisConceptoCondOper', 'Y', 't.nombre', mfiltro, null, null);
            consultaConcepto.cantidad = 10;
            this.addConsultaCatalogos('CONCEPTOCONDICIONOPER', consultaConcepto, this.lcconceptocondicionoperativa, this.llenarConcepto, 'pk', this.componentehijo);
        }
        else {
            const consultaConcepto = super.crearConsulta('TvisConceptoCondOper', 'Y', 't.nombre', {}, null, null);
            consultaConcepto.cantidad = 10;
            this.addConsultaCatalogos('CONCEPTOCONDICIONOPER', consultaConcepto, this.lcconceptocondicionoperativa, this.llenaListaCatalogo, 'pk', this.componentehijo);
        }

        this.ejecutarConsultaCatalogos();
    }


    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.cambiarTodas();
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }

    fijarListaAgencias(csucursal: any) {

        this.lagencias = [];
        this.mcampos.ageinicio = 1;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    hasta(): void {

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) >= Number(this.mcampos.sucinicio)) {
                this.lsucursales2.push({ label: a.label, value: a.value });
            }
        });

    }
    public llenarConcepto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        while (pLista.length > 0) {
            pLista.pop();
        }
        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const reg = pListaResp[i];
                pLista.push({ label: reg.nombre, value: reg.pk.cconcepto });
            }
        }
    }

    private obtenerNombreconcepto(conceptocond: string): string {
        let nombreconcepto = "";
        this.lcconceptocondicionoperativa.forEach(conceptoc => {
            if (conceptoc.value == conceptocond) {
                nombreconcepto = conceptoc.label;
            }
        });
        return nombreconcepto;
    }

    private obtenerNombrecondicion(ccondicionop: string): string {
        let nombrecondicion = "";
        this.lcondicionoperativa.forEach(condiciono => {
            if (condiciono.value == ccondicionop) {
                nombrecondicion = condiciono.label;
            }
        });
        return nombrecondicion;
    }
    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/cambiocondicionoperativa.jasper';
        this.jasper.nombreArchivo = 'REPORTE_DE_CONDICION_OPERATIVA';

        // Agregar parametros

        this.jasper.parametros.fdesde = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.fhasta = this.fechaToInteger(this.mfiltros.ffin);

        if (this.mcampos.condicionoperativa != undefined && this.mcampos.condicionoperativa != null && this.mcampos.condicionoperativa != '') {
            this.jasper.parametros.ccondicionoperativa = this.mcampos.condicionoperativa;
        } else {
            this.jasper.parametros.ccondicionoperativa = '0';
        }

        if (this.mcampos.conceptocondicionoperativa != undefined && this.mcampos.conceptocondicionoperativa != null && this.mcampos.conceptocondicionoperativa != '') {
            this.jasper.parametros.cconcepto = this.mcampos.conceptocondicionoperativa;
        } else {
            this.jasper.parametros.cconcepto = '0';
        }

        if (this.mcampos.condicionoperativa != undefined && this.mcampos.condicionoperativa != null && this.mcampos.condicionoperativa != '') {

            this.jasper.parametros.ncondicionoperativa = this.obtenerNombrecondicion(this.mcampos.condicionoperativa);
        } else {
            this.jasper.parametros.ncondicionoperativa = 'TODOS';
        }

        if (this.mcampos.conceptocondicionoperativa != undefined && this.mcampos.conceptocondicionoperativa != null && this.mcampos.conceptocondicionoperativa != '') {

            this.jasper.parametros.nconcepto = this.obtenerNombreconcepto(this.mcampos.conceptocondicionoperativa);
        } else {
            this.jasper.parametros.nconcepto = 'TODOS';
        }


        this.jasper.generaReporteCore();
    }
}
