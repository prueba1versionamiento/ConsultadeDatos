import { Component, OnInit, AfterViewInit, ViewChild, DoCheck } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovOperacionI } from '../interfaces/lov-operacion.interface';
import { RegSelectedLovI } from '../../lov/personas/interfaces/LovPersonaI.interface';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-solicitud-retiro',
    templateUrl: 'solicitudRetiro.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class SolicitudRetiroComponent extends BaseComponent implements OnInit, AfterViewInit, DoCheck {

    @ViewChild('reporteCierreCuenta', { static: false })
    public reporteCierreCuenta: JasperComponent;

    @ViewChild('reporteRetiroSocio', { static: false })
    public reporteRetiroSocio: JasperComponent;

    @ViewChild('reporteCierreCuentaBenef', { static: false })
    public reporteCierreCuentaBenef: JasperComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovPersonas', { static: true })
    public lovPersonas: LovPersonasComponent;

    @ViewChild('lovPersonasBeneficiario', { static: true })
    public lovPersonasBeneficiario: LovPersonasComponent;

    private csolicitud = 0;
    public lmotivos: SelectItem[] = [{ label: '...', value: null }];
    public lmotivostotal: SelectItem[] = [{ label: '...', value: null }];

    public loperacioncuenta: LovOperacionI[] = [];
    public isVisibleLovOperaciones: boolean = false;
    public isVisibleDialogBenef: boolean = false;
    public ischeckedCuenta: boolean = false;
    public isMostrarFormBenef: boolean = false;

    public isVisibleLovOperacionesCuenta: boolean = false;

    public tiporetiroTransExitosaAnterior: string = '';

    public ltiporetiro: SelectItem[] = [{ label: 'Seleccionar...', value: null }];
    public lcuentacierre: string[] = [];
    public lcuentaacreditada: string = '';
    public selectedCuentaRetiro: any;
    public selectedCuentaBeneficiaria: any;
    public lstCuentasCierre: string[];

    public isCuentaBeneficiario: boolean = false;
    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDRETIRO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }
    ngDoCheck(): void {
        //Called every time that the input properties of a component or a directive are checked. Use it to extend change detection by performing a custom check.
        //Add 'implements DoCheck' to the class.   
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarLovOperacionVista() {
        if (!this.mcampos.cpersona) {
            return;
        }
        this.encerarConsulta();
        this.crearDtoConsultaLovOperacion();
        super.consultar();
    }

    crearDtoConsultaLovOperacion(): Consulta {
        this.loperacioncuenta = [];
        let filtro: any;
        if (this.mcampos.tretiro === '1') {
            filtro = {
                cpersona: this.mcampos.cpersona,
                cmodulo: 5,
                cproducto: 1,
                cestatus: 'ACT'
            };
        } else {
            if (this.isVisibleDialogBenef && this.mcampos.tretiro === '2') {
                filtro = {
                    cpersona: this.mcampos.cpersonabeneficiaria,
                    cmodulo: 5,
                    cproducto: 1
                };
            } else {
                filtro = {
                    cpersona: this.mcampos.cpersona,
                    cmodulo: 5,
                    cproducto: 1
                };
            }
        }


        const filtroEspecial: any = {
            ctipoproducto: 'in (1,2,10)'
        };

        const consulta: Consulta = super.crearConsulta('TvisOperacion', 'Y', 't.pk', filtro, filtroEspecial);

        consulta.addSubquery('TgenMoneda', 'nombre', 'nmoneda', 'i.pk = t.cmoneda');
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');

        this.addConsultaPorAlias('LOVOPERACION', consulta);
        return consulta;
    }


    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        if ('LOVOPERACION' in resp) {
            this.loperacioncuenta = resp['LOVOPERACION'];
            this.isVisibleLovOperaciones = this.mcampos.tretiro === '2' && this.loperacioncuenta.length > 0 && !this.isVisibleDialogBenef;
            this.isVisibleLovOperacionesCuenta = this.mcampos.tretiro === '1' && this.loperacioncuenta.length > 0;
        }

    }
    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.isSeleccionadoCuenta();
        const isValid: boolean = this.validaGrabar();
        if (!isValid) {
            return;
        }
        this.lcuentacierre = this.lstCuentasCierre;

        if (!this.estaVacio(this.mcampos.cpersona) && !this.estaVacio(this.mcampos.motivos)) {
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;
            this.rqMantenimiento.motivos = this.mcampos.motivos;
            this.rqMantenimiento.ctiporetiro = this.mcampos.tretiro;
            this.rqMantenimiento.coperacionacreditacion = this.mcampos.coperacionacreditacion;
            if (this.mcampos.tretiro === '2') {

                if (this.isMostrarFormBenef) {
                    if (this.mcampos.isbeneficiario) {
                        const nsegundo: string = this.mcampos.nsbeneficiaria === undefined ? ' ' : ` ${this.mcampos.nsbeneficiaria} `;
                        const sapellido: string = this.mcampos.asbeneficiaria === undefined ? '' : ` ${this.mcampos.asbeneficiaria}`;
                        const ncompletobenf: string = this.mcampos.npbeneficiaria.trim() + nsegundo + this.mcampos.apbeneficiaria + sapellido;
                        this.rqMantenimiento.nbeneficiario = ncompletobenf;
                        this.rqMantenimiento.identbeneficiario = this.mcampos.identificacionbeneficiaria;
                        this.rqMantenimiento.isbeneficiario = this.mcampos.isbeneficiario;
                    } else {
                        this.rqMantenimiento.nbeneficiario = null;
                        this.rqMantenimiento.identbeneficiario = null;
                        this.rqMantenimiento.isbeneficiario = this.mcampos.isbeneficiario;

                    }
                } else {
                    this.rqMantenimiento.nbeneficiario = this.mcampos.npersonabeneficiaria;
                    this.rqMantenimiento.identbeneficiario = this.mcampos.identificacionbeneficiaria;
                    this.rqMantenimiento.isbeneficiario = this.mcampos.isbeneficiario;
                }
                this.rqMantenimiento.lcuentacierre = this.lcuentacierre;
            }
        }
        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    obtenerLcuentaCierre(): string[] {
        let lista: string[] = this.loperacioncuenta.filter(cuenta => cuenta.isseleccionado).map(rcuenta => rcuenta.pk);
        return lista;
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
        // const mantenimiento = super.getMantenimiento(1);
        // super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        let isValido: boolean = false;
        if (this.tran == '33' && this.mcampos.cpersona == undefined) {
            super.mostrarMensajeError('ESCOJA LA PERSONA.');
        }
        if (this.estaVacio(this.mcampos.motivos)) {
            super.mostrarMensajeError('SELECCIONE EL MOTIVO.');
        }
        if (this.estaVacio(this.mcampos.tretiro)) {
            super.mostrarMensajeError('SELECCIONE EL TIPO DE RETIRO.');
        }
        /*if (this.mcampos.isbeneficiario && this.mcampos.tretiro === '2' && this.selectedCuentaBeneficiaria === undefined) {
            super.mostrarMensajeError('DEBE SELECCIONAR UNA CUENTA BENEFICIARIA');
            this.isVisibleDialogBenef = true;
            return;
        }
        if (!this.ischeckedCuenta && this.mcampos.tretiro === '2') {
            super.mostrarMensajeError('SELECCIONE LA CUENTA QUE DESEA CERRAR');
            this.isVisibleLovOperaciones = true;
            return;
        }*/
        if (this.mcampos.tretiro === '2' && (this.lstCuentasCierre === undefined || this.estaVacio(this.lstCuentasCierre))) {
            super.mostrarMensajeError('SELECCIONE LA CUENTA QUE DESEA CERRAR');
            this.mcampos.motivos = null;
            return;
        }

        switch (this.mcampos.tretiro) {
            case '1':
                if (this.mcampos.cpersona && this.mcampos.motivos) {
                    isValido = true;
                }
                break;
            case '2':
                if (this.mcampos.cpersona && this.mcampos.motivos && this.ischeckedCuenta) {
                    isValido = true;
                }
                if (this.mcampos.cpersona && this.mcampos.motivos && !this.mcampos.isbeneficiario) {
                    isValido = true;
                }
                if (this.mcampos.cpersona && this.mcampos.motivos && this.mcampos.isbeneficiario) {
                    if (this.isMostrarFormBenef) {
                        isValido = this.validaFormBenef();
                    } else {
                        isValido = !this.estaVacio(this.mcampos.cpersonabeneficiaria) && !this.estaVacio(this.mcampos.npersonabeneficiaria);
                    }
                }
                break;
        }

        return isValido;
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            this.tiporetiroTransExitosaAnterior = this.mcampos.tretiro;
        }
        /*else {
            if (this.mcampos.tretiro === '2') {
                this.isVisibleLovOperaciones = true;
            }
        } */
    }

    limpiarTransaccion() {
        this.lovPersonas.encerarFiltros();
        this.lcuentacierre = [];
        this.mcampos.tretiro = null;
        this.mcampos.motivos = null;
        this.mcampos.cpersona = null;
        this.mcampos.npersona = null;
        this.lstCuentasCierre = [];
        this.mcampos.coperacionacreditacion = null;
        this.mcampos.npersonabeneficiaria = null;
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.mcampos.isbeneficiario = false;
        this.limpiarTransaccion();
        this.lovPersonas.encerarConsulta();
        this.lovPersonas.encerarFiltros();
        this.lovPersonas.showDialog();

    }

    fijaTipoRetiro(): void {
        const isCierreCuenta: boolean = this.mcampos.tretiro === '2';
        if (isCierreCuenta) {
            this.consultarLovOperacionVista();
        }
    }
    /**Muestras las cuentas asocidas a la persona */
    cargarCuenta(): void {
        if (this.mcampos.tretiro === '1') {
            this.consultarLovOperacionVista();
        }

    }
    //selecciona cuenta
    seleccionarCuenta(reg): void {
        this.mcampos.coperacionacreditacion = reg.pk;
        this.selectedCuentaRetiro = reg;
        //this.isVisibleLovOperacionesCuenta = false;


    }
    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: RegSelectedLovI): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
        this.lovPersonas.encerarFiltros();
    }

    /**Muestra lov de personas */
    mostrarLovPersonaBeneficiario(): void {
        this.lovPersonasBeneficiario.encerarConsulta();
        this.lovPersonasBeneficiario.encerarFiltros();
        this.lovPersonasBeneficiario.showDialog();

    }
    /**Retorno de lov de personas. */
    fijarLovPersonaSelecBeneficiario(reg: RegSelectedLovI): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersonabeneficiaria = reg.registro.cpersona;
            this.mcampos.npersonabeneficiaria = reg.registro.nombre;
            this.mcampos.identificacionbeneficiaria = reg.registro.identificacion;
        }
        this.lovPersonas.encerarFiltros();
    }

    cargarCuentaBeneficiario() {
        this.consultarLovOperacionVista();

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaMotivoRetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 400 }, {});
        consultaMotivoRetiro.cantidad = 50;
        this.addConsultaCatalogos('MOTIVORETIRO', consultaMotivoRetiro, this.lmotivos, super.llenaListaCatalogo, 'pk.cdetalle');
        const consultactiporetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9200 }, {});
        this.addConsultaCatalogos('TIPORETIRO', consultactiporetiro, this.ltiporetiro, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(tipo: number): void {
        this.reporteRetiroSocio.encerar();
        this.reporteRetiroSocio.nombreReporteJasper = '3/retiro_socion.jasper';
        this.reporteRetiroSocio.nombreArchivo = 'Solicitud_retiro_socio_' + this.rqMantenimiento.cpersona;
        //Agregar parametros
        this.reporteRetiroSocio.parametros.cpersonasolicitud = `${this.rqMantenimiento.cpersona}|long`;
        this.reporteRetiroSocio.generaReporteCore();
        this.limpiarTransaccion();
    }

    public descargarReporteBenf(): void {
        this.reporteCierreCuentaBenef.encerar();
        this.reporteCierreCuentaBenef.nombreReporteJasper = '3/cierre_cuenta_beneficiario.jasper';
        this.reporteCierreCuentaBenef.nombreArchivo = 'Solicitud_cierre_cuenta_beneficiario' + this.rqMantenimiento.cpersona;
        //Agregar parametros
        this.reporteCierreCuentaBenef.parametros.cpersonasolicitud = `${this.rqMantenimiento.cpersona}|long`;
        this.reporteCierreCuentaBenef.generaReporteCore();
        this.limpiarTransaccion();
    }


    public descargarReporteCierreCuenta(): void {
        this.reporteCierreCuenta.encerar();
        this.reporteCierreCuenta.nombreReporteJasper = '3/retirosocio_cierrecuenta.jasper';
        this.reporteCierreCuenta.nombreArchivo = 'Solicitud_retiro_socio_cuenta' + this.rqMantenimiento.cpersona;

        //Agregar parametros
        this.reporteCierreCuenta.parametros.cpersonasolicitud = `${this.rqMantenimiento.cpersona}|long`;

        this.reporteCierreCuenta.generaReporteCore();
        this.limpiarTransaccion();
    }

    isSeleccionadoCuenta() {
        const isOperacionSize: number = this.loperacioncuenta.filter(operacion => operacion.isseleccionado).length;
        this.ischeckedCuenta = isOperacionSize > 0 ? true : false;
    }

    confirmarBeneficiario(reg) {
        if (this.isMostrarFormBenef) {
            if (this.isMostrarFormBenef && this.mcampos.isbeneficiario) {
                const isValidFormBenf: boolean = this.validaFormBenef();
                if (isValidFormBenf) {
                    this.isVisibleDialogBenef = false;
                }
            }
        } else {
            let isValidFind: boolean = !this.estaVacio(this.mcampos.cpersonabeneficiaria) && !this.estaVacio(this.mcampos.npersonabeneficiaria);
            if (this.mcampos.cpersona == this.mcampos.cpersonabeneficiaria) {
                this.mostrarMensajeError('No se puede elegir la misma persona que realiza la transaccion.'.toUpperCase());
                return;
            }
            //this.selectedCuentaBeneficiaria = reg;
            this.isVisibleLovOperaciones = false;
        }
    }

    confirmarOperacionBeneficiario() {
        if (this.selectedCuentaBeneficiaria != undefined && this.selectedCuentaBeneficiaria.isseleccionado) {
            this.mostrarMensajeInfo('CUENTA BENEFICIARIA SELECCIONADA [ ' + this.selectedCuentaBeneficiaria.mdatos.ntipoproducto + ': ' + this.selectedCuentaBeneficiaria.pk + ' ]');
        }

        this.isVisibleDialogBenef = false;
        //this.isVisibleLovOperacionesCuenta = false;
    }

    seleccionarCuentasCierre(reg) {
        let lista: string[] = this.loperacioncuenta.filter(cuenta => cuenta.isseleccionado).map(rcuenta => rcuenta.pk);
        this.lstCuentasCierre = lista;
    }

    confirmarCuentaACerrar() {
        if (this.lstCuentasCierre === undefined || this.estaVacio(this.lstCuentasCierre)) {
            super.mostrarMensajeError('DEBE SELECCIONAR UNA CUENTA PARA EL RESPECTIVO CIERRE');
            return;
        }
        this.isVisibleLovOperaciones = false;
    }

    confirmarOperacionAcreditacion() {
        if (this.selectedCuentaRetiro === undefined || !this.selectedCuentaRetiro.isseleccionado) {
            super.mostrarMensajeError('DEBE SELECCIONAR UNA CUENTA PARA LA ACREDITACIÓN');
            return;
        }

        if (this.selectedCuentaRetiro != undefined && this.selectedCuentaRetiro.isseleccionado) {
            this.mostrarMensajeInfo('CUENTA SELECCIONADA PARA ACREDITACIÓN [ ' + this.selectedCuentaRetiro.mdatos.ntipoproducto + ': ' + this.selectedCuentaRetiro.pk + ' ]');
        }
        this.isVisibleLovOperacionesCuenta = false;
    }
    /**
     * Metodo que personaliza un mensaje de error generico
     * @param input 
     * @returns mensaje personalizado
     */
    msjErrorFormGeneral(input: string): string {
        return `Debe Ingresar ${input}, por favor`.toUpperCase();
    }
    /**
     * Metodo que valida el formulario beneficiario
     * @returns El form valido (true) - el form invalido false
     */
    validaFormBenef(): boolean {
        let isValido: boolean = false;
        if (this.estaVacio(this.mcampos.npbeneficiaria)) {
            this.mostrarMensajeError(this.msjErrorFormGeneral('primer nombre'));
        }
        // if (this.estaVacio(this.mcampos.nsbeneficiaria)) {
        //     this.mostrarMensajeError(this.msjErrorFormGeneral('segundo nombre'));
        // }
        if (this.estaVacio(this.mcampos.apbeneficiaria)) {
            this.mostrarMensajeError(this.msjErrorFormGeneral('primer apellido'));
        }
        // if (this.estaVacio(this.mcampos.asbeneficiaria)) {
        //     this.mostrarMensajeError(this.msjErrorFormGeneral('segundo apellido'));
        // }

        if (this.estaVacio(this.mcampos.identificacionbeneficiaria)) {
            this.mostrarMensajeError(this.msjErrorFormGeneral('identificacion'));
        }
        let sizeIdentificacion: number = this.mcampos.identificacionbeneficiaria ? this.mcampos.identificacionbeneficiaria.length : 0;
        if (!(sizeIdentificacion == 10 || sizeIdentificacion == 13)) {
            this.mostrarMensajeError(this.msjErrorFormGeneral('una identificacion correcta'));
            return false;
        }
        let isFormComplete: boolean = !this.estaVacio(this.mcampos.identificacionbeneficiaria) && !this.estaVacio(this.mcampos.npbeneficiaria)
            && !this.estaVacio(this.mcampos.apbeneficiaria);
        if (isFormComplete) {
            isValido = true;
        }

        return isValido;
    }

    isBeneficiario() {
        this.isCuentaBeneficiario = false
        this.isVisibleDialogBenef = this.mcampos.isbeneficiario;
        if (this.mcampos.tretiro === '2') {
            this.loperacioncuenta = [];
            //this.isCuentaBeneficiario = true;
        }
    }

    finConsultaLovPersona(sizelregistro: number) {
        if (this.mcampos.isbeneficiario) {
            if (sizelregistro == 0) {
                this.mostrarMensajeWarn('No se encontro persona registrada en el sistema.'.toUpperCase());
                this.lovPersonas.displayLov = false;
            }
            this.isMostrarFormBenef = sizelregistro == 0;
        }
        setTimeout(() => {
            this.limpiarMensajes();
        }, 2000);
    }

}