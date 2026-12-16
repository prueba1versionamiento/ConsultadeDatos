import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../lov/operacion/componentes/lov.operacionVista.component';
import { LovConceptoComponent } from '../../../../monetario/lov/concepto/componentes/lov.concepto.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-nota-debito',
    templateUrl: 'notaDebito.html',
    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, ConfirmDialogModule, LovOperacionVistaComponent, LovConceptoComponent, JasperModule]
})
export class NotaDebitoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild(LovConceptoComponent, { static: false })
    private lovConcepto: LovConceptoComponent;

    public afectasucursaloperacion = true; // false genera intersucursales
    public total = 0;
    public mensaje = null;
    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public confirmado: boolean = false;

    listaConceptoAgencia = "";
    habilitarsucursal = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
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

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        this.rqConsulta.mdatos.cconcepto = this.mcampos.cconcepto;
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        this.lregistrosOriginales = resp.atraso;
        this.lregistros = resp.atraso;

        if (resp.cod == "OK") {
            if (resp.SERVICIOSRUBROS != undefined)
                this.listaConceptoAgencia = resp.SERVICIOSRUBROS.texto;

            if (resp.RUBROS != undefined) {
                super.postQueryEntityBean(resp);
                this.validarRubroAgencia(this.mcampos.cconcepto);
            }
        }





    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.total <= 0) {
            this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError('NÚMERO DE DOCUMENTO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.comentario) && this.estaVacio(this.mcampos.cconcepto)) {
            this.mostrarMensajeError('COMENTARIO O CONCEPTO REQUERIDO');
            return;
        }

        if (this.confirmado) {

            this.lmantenimiento = []; // Encerar Mantenimiento

            this.rqMantenimiento.monto = this.total;
            this.rqMantenimiento.montointersucursal = this.total;

            this.crearDtoMantenimiento();
            // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
            super.grabar({ multiplecommit: false });
        } else {
            this.confirmar();
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.mensaje;
        }
    }

    public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;

                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.lovOperacionVista.mfiltros.cestatus = 'ACT';
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
    }

    /**Muestra lov de personas */
    mostrarLovConcepto(): void {
        this.lovConcepto.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.cconcepto;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.mfiltros.cconcepto = reg.registro.cconcepto;
            this.rqConsulta.cconcepto = reg.registro.cconcepto;
            this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
            this.consultar();
        }
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/notacreditodebito_indv.jasper';
        this.jasper.nombreArchivo = 'REPORTE-NOTA-DEBITO-INDIVIDUAL';

        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.parametros.debito = 1;
        this.jasper.generaReporteCore();
    }

    public refresaSucursal() {
        let csucursalfectar = this.validarRubroAgencia(this.mcampos.cconcepto);
        if (csucursalfectar == 0) {
            if (this.afectasucursaloperacion) {
                this.rqMantenimiento.csucursalregistro = null;
            } else {
                this.rqMantenimiento.csucursalregistro = this.lsucursales[0].value;
            }
            this.confirmado = false;
        }

    }
    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const mfiltroparametros = {
            't.pk.codigo =': "'CCONCEPTO-SERVICIO-SUCURSAL'"
        };
        const consultaParametro = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametros);
        this.addConsultaPorAlias('SERVICIOSRUBROS', consultaParametro);


        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursal, 'pk.csucursal', this.componentehijo, false);

        this.ejecutarConsultaCatalogos();
        super.consultar();
    }

    public llenarSucursal(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, 'pk.csucursal', agregaRegistroVacio, componente);
    }

    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }
    confirmar() {
        let mensaje = "SE AFECTARÁ EN LA SUCURSAL DE LA OPERACIÓN";
        if (!this.afectasucursaloperacion) {
            //  this.rqMantenimiento.csucursalregistro = this.lsucursales[0].value;
            mensaje = "SE AFECTARÁ EN LA SUCURSAL DE " + this.obtenerNombresucursal(this.rqMantenimiento.csucursalregistro);
        }
        this.confirmado = false;
        this.confirmationService.confirm({
            message: mensaje,
            header: 'Confirmación',
            icon: 'pi pi-check-circle',
            accept: () => {
                this.confirmado = true;
                this.grabar();
            },
            reject: () => {

            }
        });
    }

    public validarRubroAgencia(cconcepto) {
        let csucursalafectar = 0;
        this.habilitarsucursal = false;
        let listaConceptos = this.listaConceptoAgencia.split(";");
        listaConceptos.forEach(conceptosucursal => {
            let arrayConceptoSucursal = conceptosucursal.split("-");
            if (arrayConceptoSucursal[0] == cconcepto) {
                csucursalafectar = parseInt(arrayConceptoSucursal[1]);
                this.afectasucursaloperacion = false;
                this.rqMantenimiento.csucursalregistro = csucursalafectar;
            }
        });
        if (csucursalafectar > 0) {
            this.mostrarMensajeInfo("EL CONCEPTO SELECCIONADO UNICAMENTE SE PUEDE AFECTAR A LA SUCURSAL " + this.obtenerNombresucursal(csucursalafectar))
            this.habilitarsucursal = true;
        }

        return csucursalafectar;
    }

}
