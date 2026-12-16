import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-certificadocertificado',
    templateUrl: 'ReimpresionCertificado.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class ReimpresionCertificadoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public permitirTodo = false;
    public permitirAgencia = false;
    public todasLasSucursales = true;
    public listaCertificado = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'SOBRANTEFALTANTECAJA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        //  this.consultarCatalogos(0);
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

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultarCatalogos(reg.registro.cpersona);
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.listaCertificado = [];
        if (resp.cod == 'OK') {


            if (typeof (resp.CERTIFICADO) != "undefined") {
                if (resp.CERTIFICADO.length > 0) {
                    this.listaCertificado = resp.CERTIFICADO;
                } else {
                    this.mostrarMensajeError("SOCIO NO TIENE DEPÓSITO EN CERTIFICADOS")
                }
            }
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    seleccionaRegistro(evento: any) {
        console.log(evento);

    }

    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (this.permitirAgencia) {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        }
        if (this.permitirTodo) {
            this.lovUsuarios.mfiltrosigual.csucursal = ""
            this.lovUsuarios.mostrarSucursal = true;
        }

        this.lovUsuarios.showDialog();
        if (this.lovUsuarios.mfiltrosigual.csucursal != undefined && this.lovUsuarios.mfiltrosigual.csucursal != null
            && this.lovUsuarios.mfiltrosigual.csucursal != "")
            this.lovUsuarios.consultar();
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
            this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.npersona;

        }
    }

    consultarCatalogos(cpersona): void {
        this.encerarConsultaCatalogos();


        const mfiltroparametrosReporteAgencia = {};
        mfiltroparametrosReporteAgencia['pk.cpersona'] = cpersona;
        const consultaParamReporteAgencia = super.crearConsulta('TvisPremioCertificados', 'Y', 't.pk.cpersona', mfiltroparametrosReporteAgencia, null);
        this.addConsultaPorAlias('CERTIFICADO', consultaParamReporteAgencia);
        super.consultar();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    fijarListaAgencias(csucursal: any) {
        this.lovUsuarios.mfiltrosigual.csucursal = this.mcampos.sucinicio;
        this.lagencias = [];
        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
            this.mcampos.ageinicio = 1;
        else
            this.mcampos.ageinicio = null;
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

    public actualizarTodasSucursales() {
        this.lovUsuarios.mfiltrosigual.csucursal = null;
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
        this.lovUsuarios.lregistros = [];
    }

    generarReporte(reg) {
        this.jasper.parametros.numerotransaccion = reg.pk.numtransaccion;
        this.jasper.parametros.reimpresion = 1;
        this.jasper.parametros.numeroespecie = parseInt(reg.pk.numespecie);
        this.jasper.generaReporteCore();

    }
    public descargarReporte(): void {

        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/actacertificado.jasper';
        this.jasper.nombreArchivo = 'ACTA ENTREGA CERTIFICADO';
        //Agregar parametros
        this.jasper.parametros.cpersona = this.mfiltros.cpersona + '|long';

    }
}
