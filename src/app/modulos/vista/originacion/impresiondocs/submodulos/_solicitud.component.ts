
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AcumulacionComponent } from '../../ingreso/submodulos/acumulacion/componentes/_acumulacion.component';
import { CabeceraComponent } from '../componentes/cabecera.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { SolicitudDatosComponent } from '../../ingreso/submodulos/solicituddatos/componentes/_solicitudDatos.component';

@Component({
    selector: 'app-solicitud',
    templateUrl: '_solicitud.html',
    standalone: false
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('tratdatos', { static: false })
    public tratdatos: JasperComponent;

    //Para manejar los nuevos reportes
    @ViewChild('aperturaAComponent', { static: false })
    public aperturaAComponent: DocsTramitesComponent;

    @ViewChild('documentCRSComponent', { static: false })
    public documentCRSComponent: DocsTramitesComponent;

    @ViewChild('documentTraDatComponent', { static: false })
    public documentTraDatComponent: DocsTramitesComponent;

    @ViewChild('documentContratoComponent', { static: false })
    public documentContratoComponent: DocsTramitesComponent;

    @ViewChild('documentSoliAdmiComponent', { static: false })
    public documentSoliAdmiComponent: DocsTramitesComponent;

    @Input()
    condicionGiro: BaseComponent;

    @Input()
    acumulacion: AcumulacionComponent;

    @Input()
    cabecera: CabeceraComponent;

    @Input()
    datos: SolicitudDatosComponent;

    enlaceCms = '';
    enlaceBancaVirtual = '';

    public lproductos: any[] = [];
    public mproducto: any = {};

    public coperacion: any;
    public desabilita = false;
    public mostrarSolicitudConsejoAdmi = false;
    // public mostrarContratoCtaCliente: Boolean = false;
    // public mostrarContratoCtaDaquimovil: boolean;
    // public mostrarContratoCtaRepresentacion: boolean;
    // public mostrarContratoCtaVista: boolean;

    public escuentaacumulacion = false;
    public esmayoredad = false;
    public cpersona = null;
    public tipopersona = 'N';
    public tienecertaportacion = false;
    public validarcertificadoAportacion = false;
    public validardebitopago = false;
    public validaroperacion = false;
    public validarcancelacredito = false;
    public vertabla = false;
    public mostrarTabla = false;
    public informacionadicional = false;
    public validarform = false;
    public tienetasapreferencial = false;
    public tieneCertificado = false;
    public esPersonaNatural = false;
    public ltratamientoDatos: any[] = [];
    public ltratamientoDatosFiltrado: any[] = [];
    public mostrarDialogoReporte = false;

    ctarea: number = 2;
    cdocumentotareaApertura: number = 1;
    cdocumentotareaCRS: number = 2;
    //cdocumentotareaTraDat: number = 3;
    cdocumentotareaContrato: number = 4;
    cdocumentotareaSolAdm: number = 12;

    mostrarContrato: boolean = false;
    tvisProductoDocumento: any[] = [];

    public cdocumentotareaCDP: number = 14; //Consentimiento datos personales\
    public ctareaCDP = 0;

    nombreUsuarioEjecutivoSeleccionado: string;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisSolicitud', 'TVISSOLICITUD', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }
    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = 0;
        this.registro.cmoneda = 'USD';
        this.registro.retieneestadocuenta = false;
        this.registro.manejalibreta = true;
        this.registro.manejahuella = false;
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
        // La consulta se hace desde el componente padre.
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto ');
        consulta.addSubquery('TvisProducto', 'nombre', 'nvisproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto ');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursalretencion and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.cagenciaretencion and i.pk.csucursal = t.csucursalretencion and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuarioejecutivo and i.pk.ccompania = t.ccompania)');

        //  consulta.addSubquery('TvisOperacion', 'coperacion', 'coperacioncertificado', 'i.cpersona = t.cpersona and i.cproducto =' + Productos.CERTIFICADOS_DE_APORTACION.cProducto + ' and i.ctipoproducto=' + Productos.CERTIFICADOS_DE_APORTACION.cTipoProducto);

        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta(csolicitud: any) {
        this.mfiltros.pk = csolicitud;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        let mfiltrosesp = {
            pk_cmodulo: `in (select i.cmodulo from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`,
            pk_cproducto: `in (select i.cproducto from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`,
            pk_ctipoproducto: `in (select i.ctipoproducto from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`
        };

        const consultaSucursal = super.crearConsulta('TvisProductoDocumento', "Y", "t.pk", {}, mfiltrosesp);
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos("TVISPRODUCTODOCUMENTO", consultaSucursal, null, null, null);

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp) {
        if (resp.cod === 'OK' && !this.estaVacio(resp.TVISPRODUCTODOCUMENTO) && resp.TVISPRODUCTODOCUMENTO != null) {
            this.mostrarContrato = true;
            this.tvisProductoDocumento = resp.TVISPRODUCTODOCUMENTO;
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        //UNICAMENTE INGRESA CUANDO SE HABRE EL DIALOGO DEL REPORTE DE TRATAMIENTO DATOS
        if (resp.cod === 'OK' && !this.estaVacio(resp.TRATAMIENTODATOS) && resp.TRATAMIENTODATOS != null) {
            this.filtrarTratamientoDatos(resp.TRATAMIENTODATOS);
            return;
        }
        if (!resp.TRATAMIENTODATOS) {
            this.consultarCatalogos();
            super.postQueryEntityBean(resp);
            if (resp.cod === 'OK' && this.registro !== undefined && this.registro.cpersona !== undefined) {

                this.enlaceCms = (!this.estaVacio(resp.ENLACEPAGINACMS)) ? resp.ENLACEPAGINACMS.texto : '';
                this.enlaceBancaVirtual = (!this.estaVacio(resp.ENLACEBANCAVIRTUAL)) ? resp.ENLACEBANCAVIRTUAL.texto : '';

                this.mcampos.cpersona = this.registro.cpersona;
                this.mcampos.nombre = this.registro.mdatos.npersona;
                this.nombreUsuarioEjecutivoSeleccionado = this.registro.mdatos.nejecutivo;

                this.lproductos = resp.PRODUCTOS;
                const { cmodulo, cproducto, ctipoproducto, deseasersocio } = this.registro; // desestructuracion de objetos.
                const [producto] = this.lproductos.filter(o => { return o.pk.cmodulo == cmodulo && o.pk.cproducto == cproducto && o.pk.ctipoproducto == ctipoproducto });
                this.mproducto = (this.estaVacio(producto)) ? {} : producto;

                this.tieneCertificado = (resp.CERTIFICADO.length > 0) ? true : false;

                this.mostrarSolicitudConsejoAdmi = (!this.estaVacio(deseasersocio)) ? deseasersocio : false;

                if (this.mproducto.escertaportacion && !this.mostrarSolicitudConsejoAdmi) {
                    this.mostrarSolicitudConsejoAdmi = true;
                }

                if (!this.estaVacio(resp.TVISSOLICITUD.mdatos.tipodepersona)) {
                    this.tipopersona = resp.TVISSOLICITUD.mdatos.tipodepersona; // N => natural | J => juridica
                    this.esPersonaNatural = (this.tipopersona == 'N') ? true : false;
                }

                if (!this.estaVacio(resp.FIRMANTES)) {
                    this.ltratamientoDatos = resp.FIRMANTES;
                }
                //mostrar solo no tiene certificado de aportacion
                // if (!this.tieneCertificado && !this.mostrarSolicitudConsejoAdmi)
                //     this.mostrarContratoCtaCliente = Productos.existecuentaCliente(ctipoproducto, cproducto);

            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.registro.esnuevo) {
            this.registro.cpersona = this.mcampos.cpersona;
        }
        this.actualizar();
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
        this.coperacion = resp.coperacion;

        /*if (this.tieneCertificado) {
            if (this.esPersonaNatural) {
                this.descargarGenericaContratos(this.mproducto.creportenaturalsoc, this.mproducto.nombrereportenaturalsoc);
            } else {
                this.descargarGenericaContratos(this.mproducto.creportejuridicosoc, this.mproducto.nombrereportejuridicosoc);
            }
        } else {
            if (this.mostrarSolicitudConsejoAdmi) {
                if (this.esPersonaNatural) {
                    this.descargarGenericaContratos(this.mproducto.creportenaturalsoc, this.mproducto.nombrereportenaturalsoc);
                } else {
                    this.descargarGenericaContratos(this.mproducto.creportejuridicosoc, this.mproducto.nombrereportejuridicosoc);
                }
            } else {
                if (this.esPersonaNatural) {
                    this.descargarGenericaContratos(this.mproducto.creportenatural, this.mproducto.nombrereportenatural);
                } else {
                    this.descargarGenericaContratos(this.mproducto.creportejuridico, this.mproducto.nombrereportejuridico);
                }
            }
        }*/

    }

    manejaRetieneEstadoCuenta(event: any) {
        if (!event.value) {
            this.registro.cagenciaretencion = null;
            this.registro.csucursalretencion = null;
        }
    }

    manejaQuiereSersocio(event: any) {
        if (!event.checked) {
            if (!this.esmayoredad || this.tipopersona !== 'N' || this.tienecertaportacion || !this.registro.deseasersocio) {
                if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
                    this.registro.montodepositoinicial = this.registro.montodepositoinicial - this.mcampos.montocertificadoaportacion;
                }
            }
        } else {
            if ((!this.estaVacio(this.esmayoredad) && this.esmayoredad || this.tipopersona !== 'N') && !this.tienecertaportacion && this.registro.deseasersocio) {
                if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
                    this.registro.montodepositoinicial = this.registro.montodepositoinicial + this.mcampos.montocertificadoaportacion;
                }
            }
        }
    }


    /*descargarGenericaContratos(nombreReporteJasper: string, nombreArchivo: string): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = nombreReporteJasper;
        this.jasper.nombreArchivo = nombreArchivo;
        this.jasper.parametros.csolicitud = this.registro.pk + '|long';
        this.jasper.parametros.cpersona = this.registro.cpersona + '|long';
        this.jasper.parametros.coperacion = this.registro.coperacion;
        this.jasper.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.jasper.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        this.jasper.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.jasper.parametros.nproducto = this.registro.mdatos.nvisproducto;

        this.jasper.generaReporteCore();
    }*/

    /*descargarReporteResidenciaFiscal(): void {
        this.fiscal.encerar();
        this.fiscal.nombreReporteJasper = '5/residenciafiscal.jasper';
        this.fiscal.nombreArchivo = 'RESIDENCIA_FISCAL_' + this.mcampos.coperacion;

        // Agregar parametros
        this.fiscal.parametros.coperacion = this.coperacion;
        this.fiscal.parametros.cpersona = this.registro.cpersona;
        this.fiscal.generaReporteCore();
    }*/

    /*descargarReporteCertificadoAportacion(): void {
        this.fiscal.encerar();
        if (this.esPersonaNatural) {
            this.fiscal.nombreReporteJasper = '5/solicitudconsejoadministracion.jasper';
            this.fiscal.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION';
        }
        else {
            this.fiscal.nombreReporteJasper = '5/solicitudconsejojuridico.jasper';
            this.fiscal.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION_JURIDICO';
        }
        // Agregar parametros
        this.fiscal.parametros.csolicitud = this.registro.pk + "|long";
        this.fiscal.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.fiscal.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.nproducto = this.registro.mdatos.nvisproducto;

        this.fiscal.generaReporteCore();
    }*/

    mostrarDialogoReportes() {
        this.crearDtoConsultaTratamientoDatos();
        super.consultar();
        this.mostrarDialogoReporte = true;
    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;
    }

    descargarReporteTratamientoDeDatos(reg: any) {
        this.tratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
        this.tratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;
        this.tratdatos.parametros.cpersona = reg.pk.cpersona + '|long';
        this.tratdatos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.tratdatos.parametros.nproducto = this.registro.mdatos.nvisproducto;
        this.tratdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        this.tratdatos.generaReporteCore();
    }

    /**
     * DTO PARA CONSULTA EN LA TABLA TPERTRATAMIENTODATOS
     */
    crearDtoConsultaTratamientoDatos() {
        this.fijarFiltrosConsultaTratamientoDatos();
        const consulta = super.crearConsulta('TperTratamientoDatos', 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 'i.pk.cpersona = t.pk.cpersona');
        this.addConsultaPorAlias('TRATAMIENTODATOS', consulta);
    }

    /**
     * FILTRO PARA BUSCAR VARIOS CPERSONA EN LA TABLA TPERTRATAMIENTODATOS
     */
    public fijarFiltrosConsultaTratamientoDatos() {
        const cpersonasArray = this.ltratamientoDatos.map(registro => registro.cpersona);
        const cpersonasString = cpersonasArray.join(", ");
        this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
    }

    /**
     * METODO PARA FILTRAR LOS FIRMANTES QUE REALIZARON
     * EL TRATAMIENTO DE DATOS EN EL MISMO PROCESO DE APERTURA CUENTAS
     * @param resp
     */
    public filtrarTratamientoDatos(resp: any) {
        const fechaHoy = new Date();
        this.ltratamientoDatosFiltrado = resp.filter(registro => {
            const itemDate = new Date(+registro.fingreso);
            return itemDate.getFullYear() === fechaHoy.getFullYear() &&
                itemDate.getMonth() === fechaHoy.getMonth() &&
                itemDate.getDate() === fechaHoy.getDate();
        });
    }

    descargarAperturaAprobacion(event: any) {
        this.aperturaAComponent.mcampos.idrelacionado = String(this.registro.pk);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.aperturaAComponent.mcampos.rutas = this.inicializarRutas();

        if (this.tipopersona == 'N') {
            this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuentahanex2.jasper';
            this.aperturaAComponent.mcampos.nombreArchivo = 'APERTURA_CUENTAS';
            this.aperturaAComponent.mcampos.posx = 400;
            this.aperturaAComponent.mcampos.posy = 600;
            this.aperturaAComponent.mcampos.pagina = 3;

            //Reporte posee un GESTOR OPERATIVO
            this.aperturaAComponent.mcampos.gestorOperativo = true;
            this.aperturaAComponent.mcampos.posxg = 50;
            this.aperturaAComponent.mcampos.posyg = 600;
            this.aperturaAComponent.mcampos.paginag = 3;

            //Enceramos los parametros
            this.aperturaAComponent.mcampos.parametros = {};
            this.aperturaAComponent.mcampos.parametros.csolicitud = this.registro.pk + '|long';
            this.aperturaAComponent.mcampos.parametros.coperacion = this.coperacion;
            this.aperturaAComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.aperturaAComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.aperturaAComponent.mcampos.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.aperturaAComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.aperturaAComponent.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.aperturaAComponent.mcampos.parametros.nproducto = this.registro.mdatos.nvisproducto;

            this.aperturaAComponent.ejecutarFirma();
        } else {
            this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturactahpjurianx3.jasper';
            this.aperturaAComponent.jasperDocs.nombreArchivo = 'APERTURA_CUENTAS';

            //Enceramos los parametros
            this.aperturaAComponent.jasperDocs.parametros.csolicitud = this.registro.pk + '|long';
            this.aperturaAComponent.jasperDocs.parametros.coperacion = this.coperacion;
            this.aperturaAComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            this.aperturaAComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.aperturaAComponent.jasperDocs.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.aperturaAComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.aperturaAComponent.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.aperturaAComponent.jasperDocs.parametros.nproducto = this.registro.mdatos.nvisproducto;

            if (event === true) {
                this.aperturaAComponent.jasperDocs.generaReporteCore();
            }
        }


    }

    descargarNuevoReporteCRS(event: any): void {

        this.documentCRSComponent.mcampos.idrelacionado = String(this.registro.pk);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentCRSComponent.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {
            this.documentCRSComponent.mcampos.nombreReporteJasper = '3/residenciafiscalPersonasNaturalesSoli.jasper';
            this.documentCRSComponent.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.registro.cpersona;
            this.documentCRSComponent.mcampos.posx = 400;
            this.documentCRSComponent.mcampos.posy = 150;
            this.documentCRSComponent.mcampos.pagina = 2;

            //Enceramos los parametros
            this.documentCRSComponent.mcampos.parametros = {};
            this.documentCRSComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentCRSComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentCRSComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentCRSComponent.mcampos.parametros.nproducto = this.registro.mdatos.nvisproducto;
            this.documentCRSComponent.mcampos.parametros.firmaJuridica = true;
            this.documentCRSComponent.mcampos.parametros.csolicitud = this.registro.pk; // parametro de csolicitud

            //Variable para que firme el jefe de agencia
            this.documentCRSComponent.mcampos.jefeAgencia = true;

            //Se desabilitar firma del asesor
            this.documentCRSComponent.mcampos.asesor = 'false';

            this.documentCRSComponent.ejecutarFirma();

        } else {
            this.documentCRSComponent.jasperDocs.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
            this.documentCRSComponent.jasperDocs.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.registro.cpersona;

            this.documentCRSComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentCRSComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentCRSComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            //this.documentCRSComponent.jasperDocs.parametros.nproducto = this.registro.mdatos.nvisproducto;

            if (event === true) {
                this.documentCRSComponent.jasperDocs.generaReporteCore();
            }
        }

    }

    descargarNuwevoReporteTratamientoDeDatos(event: any) {

        this.documentTraDatComponent.mcampos.idrelacionado = String(this.registro.pk);

        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentTraDatComponent.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {

            this.documentTraDatComponent.mcampos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
            this.documentTraDatComponent.mcampos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.registro.cpersona;

            //Enceramos los parametros
            this.documentTraDatComponent.mcampos.parametros = {};
            this.documentTraDatComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentTraDatComponent.mcampos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            this.documentTraDatComponent.mcampos.parametros.nproducto = this.registro.mdatos.nvisproducto;
            this.documentTraDatComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

            this.documentTraDatComponent.mcampos.posx = 450;
            this.documentTraDatComponent.mcampos.posy = 120;
            this.documentTraDatComponent.mcampos.pagina = 1;

            //Parametro para no ejecutar firma de documento
            this.documentTraDatComponent.mcampos.firma = 'false';

            //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
            this.documentTraDatComponent.mcampos.parametros.firmaJuridica = true;

            this.documentTraDatComponent.ejecutarFirma();
        } else {
            this.documentTraDatComponent.jasperDocs.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
            this.documentTraDatComponent.jasperDocs.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.registro.cpersona;

            //Enceramos los parametros
            this.documentTraDatComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentTraDatComponent.jasperDocs.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            //this.documentTraDatComponent.jasperDocs.parametros.nproducto = this.registro.mdatos.nvisproducto;
            //this.documentTraDatComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

            if (event === true) {
                this.documentTraDatComponent.jasperDocs.generaReporteCore();
            }
        }
    }


    procesoDescargarGenericaContratos(event: any): void {
        if (this.tieneCertificado) {
            if (this.esPersonaNatural) {
                const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'NS');
                if (reporte) {
                    this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event);
                } else {
                    this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                }
            } else {
                const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'JS');
                if (reporte) {
                    this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event, true);
                } else {
                    this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                }
            }
        } else {
            if (this.mostrarSolicitudConsejoAdmi) {
                if (this.esPersonaNatural) {
                    const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'NS');
                    if (reporte) {
                        this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event);
                    } else {
                        this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                    }
                } else {
                    const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'JS');
                    if (reporte) {
                        this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event, true);
                    } else {
                        this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                    }
                }
            } else {
                if (this.esPersonaNatural) {
                    const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'N');
                    if (reporte) {
                        this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event);
                    } else {
                        this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                    }
                } else {
                    const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo == 'J');
                    if (reporte) {
                        this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event, true);
                    } else {
                        this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
                    }
                }
            }
        }


    }

    descargarNuevoGenericaContratos(nombreReporteJasper: string, nombreArchivo: string, x: number, y: number, pagina: number, event: any, esManual: boolean = false): void {

        this.documentContratoComponent.mcampos.idrelacionado = String(this.registro.pk);
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentContratoComponent.mcampos.rutas = this.inicializarRutas();

        if (esManual) {

            this.documentContratoComponent.jasperDocs.nombreReporteJasper = nombreReporteJasper;
            this.documentContratoComponent.jasperDocs.nombreArchivo = nombreArchivo;

            this.documentContratoComponent.jasperDocs.parametros.csolicitud = this.registro.pk + '|long';
            this.documentContratoComponent.jasperDocs.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentContratoComponent.jasperDocs.parametros.coperacion = this.coperacion;
            this.documentContratoComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentContratoComponent.jasperDocs.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.documentContratoComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentContratoComponent.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            //this.documentContratoComponent.jasperDocs.parametros.nproducto = this.registro.mdatos.nvisproducto;

            if (event === true) {
                this.documentContratoComponent.jasperDocs.generaReporteCore();
            }


        } else {

            this.documentContratoComponent.mcampos.nombreReporteJasper = nombreReporteJasper;
            this.documentContratoComponent.mcampos.nombreArchivo = nombreArchivo;

            //Enceramos los parametros
            this.documentContratoComponent.mcampos.parametros = {};
            this.documentContratoComponent.mcampos.parametros.csolicitud = this.registro.pk + '|long';
            this.documentContratoComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentContratoComponent.mcampos.parametros.coperacion = this.coperacion;
            this.documentContratoComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentContratoComponent.mcampos.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
            this.documentContratoComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentContratoComponent.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.documentContratoComponent.mcampos.parametros.nproducto = this.registro.mdatos.nvisproducto;

            this.documentContratoComponent.mcampos.posx = x; //400
            this.documentContratoComponent.mcampos.posy = y; //450
            this.documentContratoComponent.mcampos.pagina = pagina; //2

            this.documentContratoComponent.mcampos.parametros.firmaJuridica = true;

            if (nombreReporteJasper === '5/contratoahorrocooperativo.jasper' || nombreReporteJasper === '5/contratoahorrocorporativo.jasper') {
                //Parametro para no ejecutar firma de documento
                this.documentContratoComponent.mcampos.firma = 'false';
            }

            if (nombreReporteJasper === '5/contrato_apertura_cta_ah_clien.jasper' || nombreReporteJasper === '5/contrato_apertura_cta_ah_soc.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = x; //400
                this.documentContratoComponent.mcampos.posyg = 125; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
            }

            if (nombreReporteJasper === '5/contrato_apertura_cta_basica.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = 235; //400
                this.documentContratoComponent.mcampos.posyg = 170; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
            }

            if (nombreReporteJasper === '5/ahorroprogramadovista.jasper') {
                //Reporte posee un GESTOR OPERATIVO
                this.documentContratoComponent.mcampos.gestorOperativo = true;
                this.documentContratoComponent.mcampos.posxg = x; //400
                this.documentContratoComponent.mcampos.posyg = y; //450
                this.documentContratoComponent.mcampos.paginag = pagina; //2
                //Se desabilitar firma del asesor
                this.documentContratoComponent.mcampos.asesor = 'false';
            }

            this.documentContratoComponent.ejecutarFirma();
        }

    }

    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.registro.mdatos.identificacion),
            solicitud: String(this.registro.pk),
            coperacion: String(this.coperacion),
            cpersona: String(this.registro.cpersona),
        };
    }

    descargarNuevoReporteCertificadoAportacion(event: any): void {

        this.documentSoliAdmiComponent.mcampos.idrelacionado = String(this.registro.pk);
        //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
        this.documentSoliAdmiComponent.mcampos.rutas = this.inicializarRutas();

        if (this.esPersonaNatural) {

            this.documentSoliAdmiComponent.mcampos.nombreReporteJasper = '5/solicitudconsejoadministracion.jasper';
            this.documentSoliAdmiComponent.mcampos.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION';

            this.documentSoliAdmiComponent.mcampos.parametros = {};
            this.documentSoliAdmiComponent.mcampos.parametros.csolicitud = this.registro.pk + "|long";
            this.documentSoliAdmiComponent.mcampos.parametros.cpersona = this.registro.cpersona + '|long';
            this.documentSoliAdmiComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentSoliAdmiComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentSoliAdmiComponent.mcampos.parametros.nproducto = this.registro.mdatos.nvisproducto;

            //Parametro para no ejecutar firma de documento
            this.documentSoliAdmiComponent.mcampos.firma = 'false';

            this.documentSoliAdmiComponent.ejecutarFirma();
        }
        else {
            this.documentSoliAdmiComponent.jasperDocs.nombreReporteJasper = '5/solicitudconsejojuridico.jasper';
            this.documentSoliAdmiComponent.jasperDocs.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION_JURIDICO';
            this.documentSoliAdmiComponent.jasperDocs.parametros.csolicitud = this.registro.pk + "|long";
            this.documentSoliAdmiComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.documentSoliAdmiComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.documentSoliAdmiComponent.jasperDocs.parametros.nproducto = this.registro.mdatos.nvisproducto;

            if (event === true) {
                this.documentSoliAdmiComponent.jasperDocs.generaReporteCore();
            }
        }
    }
}
