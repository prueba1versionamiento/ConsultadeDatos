import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import html2canvas from 'html2canvas';
import { BovedaSaldoGaugeComponent } from '../../submodulos/bovedaSaldoGauge.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ChartModule } from 'angular-highcharts';

@Component({
    selector: 'app-datos-generales',
    templateUrl: 'datosgenerales.html',
    standalone: true,
    imports: [SharedModule, BovedaSaldoGaugeComponent, ChartModule],
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(BovedaSaldoGaugeComponent, { static: true })
    gauge: BovedaSaldoGaugeComponent;

    readOnly: boolean = true;

    datosjson: any = {};

    imagen: string = "https://www.pngall.com/wp-content/uploads/5/User-Profile-PNG.png";

    activeIndex = 0;

    public ldirecciones: SelectItem[] = [{ label: '...', value: null }];

    public montoExcedente: number;

    mostrarSaldo: boolean;

    lregexcesoefectivo: any[] = [];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'TUSUARIOSESSION', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
        this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.mcampos.cusuario = this.appService.dtoServicios.mradicacion['cu'];
        this.mcampos.ccompania = this.appService.dtoServicios.mradicacion['cc'];
        this.mcampos.csucursal = this.appService.dtoServicios.mradicacion['cs'];
        this.mcampos.nombreSucursal = this.appService.dtoServicios.mradicacion['ns'];
        this.mcampos.cagencia = this.appService.dtoServicios.mradicacion['cag'];
        this.mcampos.cventanilla = this.appService.dtoServicios.mradicacion['cvent'];
        this.consultar();
        this.consultarCatalogos();
        this.consultarImagenFuncionario();
    }

    ngAfterViewInit() {
        //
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const mFiltroSaldoBovedaRoles = { 't.pk.codigo =': "'SALDOBOVEDAROLES'" };
        const conSaldoBovedaRoles = super.crearConsulta('TgenParametros', 'N', 't.pk', null, mFiltroSaldoBovedaRoles);
        this.addConsultaPorAlias('BOVEDAROLES', conSaldoBovedaRoles);

        const mFiltroWhastapp = {};
        mFiltroWhastapp['pk.codigo'] = 'WHATSAPP_COMPANIA';
        const consWhastapp = super.crearConsulta('TgenParametros', 'N', 't.pk', mFiltroWhastapp, null);
        this.addConsultaPorAlias('WHASTAPPCOMPANIA', consWhastapp);

        const mFiltroCallCenter = {};
        mFiltroCallCenter['pk.codigo'] = 'CALL_CENTER';
        const consCallCenter = super.crearConsulta('TgenParametros', 'N', 't.pk', mFiltroCallCenter, null);
        this.addConsultaPorAlias('CALLCENTER', consCallCenter);

        let crol = this.appService.dtoServicios.mradicacion['roles'];
        let rol = this.appService.crol;
        if (this.verificarControlEfectivo(crol, rol)) {
            this.rqConsulta.CODIGOCONSULTA = 'CONTROLEXCESOCAJA';
            this.rqConsulta.cventanillaext = this.appService.dtoServicios.mradicacion['cvent'];
        }

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAINFORMACIONFUNCIONARIO';
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.crol = 77;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.datosjson = resp.DATOSFUNCIONARIO;
                    this.asignarDatosFuncionario();
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public asignarDatosFuncionario() {
        this.mcampos.cedula = this.datosjson[0];
        this.mcampos.nombrescompleto = this.datosjson[1];
        this.mcampos.cargo = this.datosjson[2];
        this.mcampos.departamento = this.datosjson[3];
        this.mcampos.fingreso = this.datosjson[4];
        this.mcampos.correo = this.datosjson[5];
        this.mcampos.telefono = this.datosjson[6];
        this.mcampos.oficina = this.datosjson[7];
        this.mcampos.nombre = this.datosjson[8];
        this.mcampos.apellido = this.datosjson[9];
        this.mcampos.extension = this.datosjson[10];
        this.mcampos.direccionAgencia = this.datosjson[11];
        this.mcampos.extensionAgencia = this.datosjson[12];
        this.mcampos.telefonoAgencia = this.datosjson[13];
        this.mcampos.cantonAgencia = this.datosjson[14];
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            this.mcampos.whastappCompania = resp?.WHASTAPPCOMPANIA?.texto
            this.mcampos.callCenterCompania = resp?.CALLCENTER?.texto
            if (resp.BOVEDAROLES != null) {
                let roleSaldoBoveda = resp.BOVEDAROLES.texto != null ? resp.BOVEDAROLES.texto : "";
                let listaRoleSaldoBoveda = roleSaldoBoveda.split(",");
                listaRoleSaldoBoveda.forEach(rol => {
                    if (rol == this.appService.crol) {
                        this.mostrarSaldo = true;
                        this.consultarSaldoBoveda();
                    }
                });
            }
            if (!this.estaVacio(resp.CONTROLEXCESOCAJA)) {
                this.mostrarMensajeError('USUARIOS CON EXCESO DE EFECTIVO DETECTADOS. REVISE EL DETALLE.');
                this.lregexcesoefectivo = resp.CONTROLEXCESOCAJA;
            }
        }
    }


    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {

        return true;
    }

    public postCommit(resp: any) {

        if (this.estaVacio(this.mcampos.cpersona) && !this.estaVacio(resp.c_pk_cpersona)) {
            this.mcampos.cpersona = resp.c_pk_cpersona;
            this.mcampos.npersona = resp.c_nombre;
            this.fijarFiltrosConsulta();
        }

        if (resp.cod == 'OK') {
            super.mostrarMensajeSuccess('TRANSACCION FINALIZADA CORRECTAMENTE');
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTADIRECCIONESIP';
        rqConsulta.cusuario = this.mcampos.cusuario;
        rqConsulta.crol = 77;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.ldirecciones = resp.DIRECCIONESIPUSUARIO;
                    this.asignarDato();
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }
    asignarDato() {
        this.mcampos.ultimaconexion = this.ldirecciones?.[0]?.['fcreacion'];
    }

    postQueryCatalogos(resp) {
        this.consultar();
    }

    public consultarImagenFuncionario() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAIMAGENFUNCIONARIO';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    if (resp.cod === 'OK') {
                        if (resp.hasOwnProperty('IMAGENBASE64') && resp.IMAGENBASE64.length > 1) {
                            this.imagen = 'data:image/jpg;base64,' + resp.IMAGENBASE64;
                        }
                    }
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    descargarFirmaImagen() {
        setTimeout(() => {
            const elemento = document.getElementById("firma");
            const elementoInput = document.getElementById("inputFrase");
            const textoFrase = document.getElementById("textoFrase");
            if (this.mcampos.frase != undefined) {
                textoFrase.innerHTML = this.mcampos.frase;
            } else {
                textoFrase.innerHTML = "";
            }
            elementoInput.style.display = "none";
            html2canvas(elemento, { useCORS: true }).then(canvas => {
                const enlaceDescarga = document.createElement('a');
                enlaceDescarga.href = canvas.toDataURL('image/png');
                enlaceDescarga.download = 'Firma_' + this.mcampos.cusuario + '_.png';
                document.body.appendChild(enlaceDescarga);
                enlaceDescarga.click();
                document.body.removeChild(enlaceDescarga);
            });
            elementoInput.style.display = "initial";
            textoFrase.innerHTML = "";
        }, 50);
    }

    consultarSaldoBoveda(): void {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.ccompania = this.mcampos.ccompania;
        rqConsulta.csucursal = this.mcampos.csucursal;
        rqConsulta.cagencia = this.mcampos.cagencia;
        rqConsulta.cusuario = this.mcampos.cusuario;
        rqConsulta.codventanilla = this.mcampos.cventanilla;
        rqConsulta.cmoneda = 'USD';
        rqConsulta.CODIGOCONSULTA = 'SALDOBOVEDA';

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.graficarSaldoDonut(resp);
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    graficarSaldoDonut(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        if (this.mcampos.csucursal != 99) {
            if (this.mostrarSaldo) {
                if (resp.SALDOBOVEDA > resp.SEGUROBOVEDA.seguroboveda) {
                    this.mostrarMensajeError('VALOR EXCEDENTE EVACUAR EFECTIVO');
                    this.montoExcedente = CimaUtil.redondear(resp.SALDOBOVEDA - resp.SEGUROBOVEDA.seguroboveda);
                }
                this.gauge.llenaDatos(resp.SALDOBOVEDA, resp.SEGUROBOVEDA.seguroboveda, this.mcampos.nombreSucursal);
            }
        }
    }

    verificarControlEfectivo(roles: any, crol) {
        if (!this.estaVacio(roles)) {
            const item = roles.find(rol => rol.id === crol);
            const coef = item ? item.coef : null;
            return coef === "1";
        }
        return false;
    }
}
