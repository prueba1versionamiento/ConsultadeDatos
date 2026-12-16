import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-ope-pagos',
    templateUrl: 'opePagos.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class OpePagosComponent extends BaseComponent implements OnInit {

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'OPEPAGOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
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

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    public cambiarSucursal(event: any) {
        this.fijarListaAgencias(Number(event.value));
    }

    public cambiarAgencia(event: any) {
        this.consultar();
    }


    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
                }
            }
        }
        this.mfiltros.cagencia = this.lagencias[1].value;
        this.consultar();
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();
        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 50;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '6/pagos_retenciones.jasper';
        this.jasper.nombreArchivo = 'OPERACIONES_PAGOS';

        // Agregar parametros
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.cpersonaejecutivo = this.mcampos.cpersona;
        this.jasper.parametros.nasesor = this.mcampos.npersona;
        if (this.tran === 604) {
            this.jasper.parametros.csucursalope = this.mfiltros.csucursal;
            this.jasper.parametros.cagenciaope = this.mfiltros.cagencia;
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.cagenciaope = this.appService.dtoServicios.mradicacion.cagencia;
        }
        if (this.tran === 404) {
            this.jasper.parametros.cpersonaejecutivo = this.appService.dtoServicios.mradicacion['cp'];
            this.jasper.parametros.nasesor = this.appService.dtoServicios.mradicacion.cusuario;
        }
        this.jasper.generaReporteCore();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

}
