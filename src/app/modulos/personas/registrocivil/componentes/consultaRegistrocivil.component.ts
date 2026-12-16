import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { LovRegCivilComponent } from '../../lov/regcivil/componentes/lov.regcivil.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-consulta-registrocivil',
    templateUrl: 'consultaRegistrocivil.html',
    standalone: true,
    imports: [SharedModule, PersonaNaturalComponent, PersonaDetalleComponent, InformacionGeneralComponent, LovPersonasComponent, LovRegCivilComponent, JasperModule, ValidacionListasNegrasComponent],
})
export class ConsultaRegistrocivilComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovRegCivilComponent, { static: true })
    private lovRegCivil: LovRegCivilComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    public listasnegras: any = [];
    public totalActualiza: any;
    public consultalistascontrol: boolean = false;
    public ltipoconsulta: any[];
    public filtroseleccionado: boolean = true;
    public ltipoidentificacion: SelectItem[];
    public ReporteRegCivilVersion = 0;
    public tipoidentificacion: any = 'C';

    @ViewChild('repregciv', { static: false })
    public repregciv: JasperComponent;

    public mostrarDialogoReporte = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);

        this.ltipoconsulta = [];
        this.ltipoconsulta.push({ label: 'Pasaporte/RUC', value: true });
        this.ltipoconsulta.push({ label: 'Nombres apellidos', value: false });

        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
        this.ltipoidentificacion.push({ label: 'PASAPORTE/RUC', value: 'E' });
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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
        this.consultalistascontrol = true;

        if (this.filtroseleccionado) {
            if (!this.estaVacio(this.mcampos.identificacion)) {
                this.crearDtoConsulta();
                super.consultar();
            } else {
                return this.mostrarMensajeError("CAMPOS REQUERIDOS");
            }
        } else {
            if (!this.estaVacio(this.mcampos.apellidomaterno) || !this.estaVacio(this.mcampos.apellidopaterno) || !this.estaVacio(this.mcampos.primernombre) || !this.estaVacio(this.mcampos.segundonombre)) {
                this.crearDtoConsulta();
                super.consultar();
            } else {
                return this.mostrarMensajeError("CAMPOS REQUERIDOS");
            }
        }
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.mostrarDialogoReporte = false;
        this.fijarFiltrosConsulta();
        this.rqConsulta.CODIGOCONSULTA = 'LISTASDECONTROL';
    }

    private fijarFiltrosConsulta() {
        this.rqConsulta.buscaridentificacion = this.filtroseleccionado;
        if (this.filtroseleccionado) {
            this.mcampos.primernombre = null;
            this.mcampos.segundonombre = null;
            this.mcampos.apellidomaterno = null;
            this.mcampos.apellidopaterno = null;

            delete this.rqConsulta.nombrecompleto;
            this.rqConsulta.identificacion = this.mcampos.identificacion;
        } else {
            this.mcampos.identificacion = null;
            delete this.rqConsulta.identificacion;
            this.rqConsulta.apellidos = this.unircampos(this.mcampos.apellidopaterno, this.mcampos.apellidomaterno);
            this.rqConsulta.nombres = this.unircampos(this.mcampos.primernombre, this.mcampos.segundonombre);
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            if (!this.estaVacio(resp.LISTASDECONTROL)) {
                this.mostrarDialogoReporte = true;
                this.registro = resp.LISTASDECONTROL[0];
                this.llenaInformacionRegistro(this.registro);
            }
        }
    }

    private tieneCampo(reg: any, campo: string): boolean {
        return campo in reg;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // this.limpiarMensajes();
        // if (!this.validarEmail(this.personaDetalleComponent.registro.email)) {
        //     return;
        // }
        // this.lmantenimiento = []; // Encerar Mantenimiento

        // super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        // super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        // this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;

        // // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        // super.grabar();
    }

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };

    validarActivosPasivos() {
        return;
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.cmodulo) && (this.rqMantenimiento.cmodulo == 3 && this.rqMantenimiento.ctransaccion == 13)) {
            // si fue mantenimiento por metodo registrarVerificacionListasNegras no hacer postcommit
            this.mostrarMensajeInfo('PARA PODER GUARDAR LA PERSONA PRIMERO SE DEBE APROBAR LA SOLICITUD QUE ACABA DE ENVIAR');
        } else {
            this.personaNaturalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
            this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        // Cauando se envia a guardar solicitud listas negras se cambia el modulo transaccion por la 3-13, poer eso siempre que se graba la persona se coloca
        // nuevamente el modulo transaccion inicial
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);

        // Enviar solo como datos para poder registrar la solicitud de listas negras, se eliminan al registrar la lista negra paraque no grabe
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));

        super.grabar();
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }

    }

    mostrarLovRegCivil(): void {
        this.lovRegCivil.rqMantenimiento.esobligatoriocdactilarrg = 1;
        this.lovRegCivil.rqMantenimiento.escreacionpersona = 0;
        this.lovRegCivil.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.lovRegCivil.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.lovRegCivil.showDialog();
    }

    fijarLovRegCivil(reg: any): void {
        this.mcampos.primernombre = null;
        this.mcampos.segundonombre = null;
        this.mcampos.apellidomaterno = null;
        this.mcampos.apellidopaterno = null;
        this.mcampos.identificacion = null;

        this.consultalistascontrol = false;
        if (reg.registro !== undefined) {
            this.registro = reg.registro;
            this.mostrarDialogoReporte = true;
            let datosRegistroCivil = reg.registro;
            this.llenaInformacionRegistro(datosRegistroCivil);
        }
    }

    llenaInformacionRegistro(datosRegistroCivil) {
        if (this.consultalistascontrol) {
            this.personaNaturalComponent.registro.apellidopaterno = this.tieneCampo(datosRegistroCivil, 'primerapellido') ? datosRegistroCivil.primerapellido : this.mcampos.apellidopaterno;
            this.personaNaturalComponent.registro.apellidomaterno = this.tieneCampo(datosRegistroCivil, 'segundoapellido') ? datosRegistroCivil.segundoapellido : this.mcampos.apellidomaterno;
            this.personaNaturalComponent.registro.primernombre = this.tieneCampo(datosRegistroCivil, 'primernombre') ? datosRegistroCivil.primernombre : this.mcampos.primernombre;
            this.personaNaturalComponent.registro.segundonombre = this.tieneCampo(datosRegistroCivil, 'segundonombre') ? datosRegistroCivil.segundonombre : this.mcampos.segundonombre;

            this.personaDetalleComponent.registro.identificacion = this.tieneCampo(datosRegistroCivil, 'nui') ? datosRegistroCivil.nui : this.mcampos.identificacion;
            this.personaNaturalComponent.registro.codigodactilar = "";
        } else {
            this.personaDetalleComponent.registro.identificacion = datosRegistroCivil.nui;
            this.personaDetalleComponent.registro.tipoidentificacdetalle = 'C';


            this.personaNaturalComponent.registro.apellidopaterno = datosRegistroCivil.primerapellido;
            this.personaNaturalComponent.registro.apellidomaterno = datosRegistroCivil.segundoapellido;
            this.personaNaturalComponent.registro.primernombre = datosRegistroCivil.primernombre;
            this.personaNaturalComponent.registro.segundonombre = datosRegistroCivil.segundonombre;
            this.personaNaturalComponent.registro.codigodactilar = (datosRegistroCivil.individualDactilar == "" || datosRegistroCivil.individualDactilar == null) ? this.lovRegCivil.mcampos.cdactilar : datosRegistroCivil.individualDactilar;
        }

        this.mcampos.cargopeps = datosRegistroCivil.cargopeps;
        this.mcampos.entidadpeps = datosRegistroCivil.entidadpeps;
        this.mcampos.cargopepsind = datosRegistroCivil.cargopepsind;
        this.mcampos.entidadpepsind = datosRegistroCivil.entidadpepsind;

        this.personaNaturalComponent.registro.genero = datosRegistroCivil.genero;
        this.personaNaturalComponent.registro.cnacionalidad = datosRegistroCivil.cnacionalidad;
        this.personaNaturalComponent.registro.mdatos.nnacionalidad = datosRegistroCivil.nnacionalidad;
        this.personaNaturalComponent.registro.estadocivilcdetalle = datosRegistroCivil.cestadocivil;
        this.personaNaturalComponent.registro.condicionciudadano = datosRegistroCivil.condicionCedulado;
        this.personaNaturalComponent.registro.fnacimiento = this.integerToDate(datosRegistroCivil.fechaNacimiento);
        this.personaNaturalComponent.registro.fexpedicionidentificacion = this.integerToDate(datosRegistroCivil.fechaCedulacion);
        this.personaNaturalComponent.registro.fdefuncion = this.integerToDate(datosRegistroCivil.fechaInscripcionDefuncion);
        this.personaNaturalComponent.registro.lugarnacimiento = datosRegistroCivil.lugarNacimiento;
        this.personaNaturalComponent.registro.nivelestudioscdetalle = datosRegistroCivil.nivelestudioscdetalle;
        this.personaNaturalComponent.registro.profesioncdetalle = datosRegistroCivil.profesioncdetalle;
        this.personaNaturalComponent.registro.mdatos.nprofesionregcivil = datosRegistroCivil.nprofesion;
        this.personaNaturalComponent.registro.fconsultaregcivil = this.fechaactual;

        this.personaNaturalComponent.calcularEdad();

        this.mcampos.esListaNegra = datosRegistroCivil.listaControl
        this.mcampos.esSentenciados = datosRegistroCivil.sentenciados
        this.mcampos.esHomonimos = datosRegistroCivil.homonimos
        this.mcampos.esEmpresaFantasma = datosRegistroCivil.empresaFantasma
        this.mcampos.esPerps = datosRegistroCivil.perps
        this.mcampos.esPerpsind = datosRegistroCivil.perpsind
        this.mcampos.esCoactivos = datosRegistroCivil.coactivas
        this.mcampos.esReportados = datosRegistroCivil.reportados
        this.mcampos.tieneVinculado = datosRegistroCivil.tieneVinculado;
        this.mcampos.esonu = datosRegistroCivil.onu
        this.mcampos.esofac = datosRegistroCivil.ofac
        this.mcampos.esgafi = datosRegistroCivil.gafi
        this.mcampos.esparaisofiscal = datosRegistroCivil.paraisofiscal;
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, { pk_cdetalle: 'not in(\'R\')' }, {});
        conTipIdentificaicon.cantidad = 10;
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'REP_LISTAS_CONTROL_VER';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('FREPORTEREGCIVILVERSION', consultaParam, null, null);
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        // this.componentedocs.valoridrelacionado = this.registro.pk.cpersona;
        if (!this.estaVacio(this.componentedocs)) {
            this.componentedocs.consultarDocumentos();
        }
        if (!this.estaVacio(resp.FREPORTEREGCIVILVERSION)) {
            this.ReporteRegCivilVersion = resp.FREPORTEREGCIVILVERSION.numero;
        }
    }

    obtenerNombreReporteListasControl(): string {
        if (!this.ReporteRegCivilVersion) {
            return '3/listasdecontrol.jasper';
        }
        if (isNaN(this.ReporteRegCivilVersion)) {
            return '3/listasdecontrol.jasper';
        }
        return '3/listasdecontrol' + '_v' + this.ReporteRegCivilVersion + '.jasper';
    }
    obtenerNombreReporteRegCivil(): string {
        if (!this.ReporteRegCivilVersion) {
            return '3/repregistrocivil.jasper';
        }
        if (isNaN(this.ReporteRegCivilVersion)) {
            return '3/listasdecontrol.jasper';
        }
        return '3/repregistrocivil' + '_v' + this.ReporteRegCivilVersion + '.jasper';
    }

    descargarReporteRegistroCivil(): void {
        if (this.consultalistascontrol) {
            this.repregciv.nombreReporteJasper = this.obtenerNombreReporteListasControl();
            this.repregciv.nombreArchivo = 'REP_CONSULTA_LISTA_CONTROL_' + this.registro.nui;

            if (!this.tieneCampo(this.registro, 'nombre')) {
                let apellidos = this.unircampos(this.personaNaturalComponent.registro.apellidopaterno, this.personaNaturalComponent.registro.apellidomaterno);
                let nombre = this.unircampos(this.personaNaturalComponent.registro.primernombre, this.personaNaturalComponent.registro.segundonombre);
                this.registro.nombre = this.unircampos(apellidos, nombre);
            }

            if (!this.tieneCampo(this.registro, 'nui')) {
                this.registro.nui = this.personaDetalleComponent.registro.identificacion;
            }

        } else {
            this.repregciv.nombreReporteJasper = this.obtenerNombreReporteRegCivil();
            this.repregciv.nombreArchivo = 'REP_REGISTRO_CIVIL_' + this.registro.nui;
        }

        this.repregciv.parametros.cargopeps = this.mcampos.cargopeps;
        this.repregciv.parametros.entidadpeps = this.mcampos.entidadpeps;
        this.repregciv.parametros.cargopepsind = this.mcampos.cargopepsind;
        this.repregciv.parametros.entidadpepsind = this.mcampos.entidadpepsind;

        // Agregar parametros
        this.repregciv.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.repregciv.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        //
        this.repregciv.parametros.idUsuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.repregciv.parametros.foto = this.registro.strFotografia;
        this.repregciv.parametros.firma = this.registro.strFirma;
        this.repregciv.parametros.numPlantilla = this.registro.numPlantilla;
        this.repregciv.parametros.userActualizacion = this.registro.userActualizacion;
        this.repregciv.parametros.fechaActualizacion = this.registro.fechaActualizacion;
        this.repregciv.parametros.listaControl = this.registro.listaControl;
        this.repregciv.parametros.tieneVinculado = this.registro.tieneVinculado;
        this.repregciv.parametros.identificacion = this.registro.nui;

        this.repregciv.parametros.nombreCompleto = this.registro.nombre;
        this.repregciv.parametros.condicionCedulado = this.registro.condicionCedulado;
        this.repregciv.parametros.lugarNacimiento = this.registro.lugarNacimiento;
        this.repregciv.parametros.fechaNacimiento = this.registro.fechaNacimientoOrig;
        this.repregciv.parametros.nacionalidad = this.registro.nacionalidad;
        this.repregciv.parametros.sexo = this.registro.generoOrig;
        this.repregciv.parametros.instruccion = this.registro.nivelestudioscdetalleOrig;
        this.repregciv.parametros.profesion = this.registro.profesioncdetalleOrig;

        this.repregciv.parametros.estadoCivil = this.registro.cestadocivilOrig;
        this.repregciv.parametros.conyugue = this.registro.conyuge;
        this.repregciv.parametros.fechaMatrimonio = this.registro.fechaMatrimonio;
        this.repregciv.parametros.nombrePadre = this.registro.nombrePadre;
        this.repregciv.parametros.nombreMadre = this.registro.nombreMadre;
        this.repregciv.parametros.fechaExpedicion = this.registro.fechaCedulacionOrig;

        this.repregciv.parametros.sentenciado = this.mcampos.esSentenciados;
        this.repregciv.parametros.homonimo = this.mcampos.esHomonimos;
        this.repregciv.parametros.emprFantasma = this.mcampos.esEmpresaFantasma;
        this.repregciv.parametros.perps = this.mcampos.esPerps;
        this.repregciv.parametros.perpsind = this.mcampos.esPerpsind;
        this.repregciv.parametros.coactivos = this.mcampos.esCoactivos;
        this.repregciv.parametros.reportados = this.mcampos.esReportados;
        this.repregciv.parametros.onu = this.mcampos.esonu;
        this.repregciv.parametros.ofac = this.mcampos.esofac;
        this.repregciv.parametros.gafi = this.mcampos.esgafi;
        this.repregciv.parametros.paraisofiscal = this.mcampos.esparaisofiscal;

        this.repregciv.parametros.fechaconsulta = this.formatearFecha();
        this.repregciv.parametros.nombreusuario = this.appService.dtoServicios.mradicacion.cusuario + " " + this.appService.dtoServicios.mradicacion['np'];
        this.repregciv.generaReporteCore();
    }

    private formatearFecha(): string {
        const fecha = new Date();
        const dia = String(fecha.getDate()).padStart(2, '0');
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const anio = fecha.getFullYear();
        return `${dia}/${mes}/${anio}`;
    }

    unircampos(campo1: any, campo2: any) {
        const campos = [
            campo1?.trim(),
            campo2?.trim()
        ];
        return campos.filter(Boolean).join(' ');
    }
}
