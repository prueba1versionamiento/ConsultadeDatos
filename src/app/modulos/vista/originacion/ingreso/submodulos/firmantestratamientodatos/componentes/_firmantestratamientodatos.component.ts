import { Component, OnInit, AfterViewInit, Input, SimpleChanges, ViewChild, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { EnrolaHuellaModule } from '@cima/modulos/biometria/huella/util/enrolahuella/enrolaHuella.module';
import { TratamientoDatosComponent } from '@cima/modulos/personas/tratamientodatos/componentes/tratamientoDatos.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';


@Component({
    selector: 'app-firmantestratamientodatos',
    templateUrl: '_firmantestratamientodatos.html',
    standalone: true,
    imports: [SharedModule, EnrolaHuellaModule, TratamientoDatosComponent, JasperModule, DocsTramitesModule]
})
export class FirmantesTratamientoDatosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('firmtratdatos', { static: false })
    public firmtratdatos: JasperComponent;

    @ViewChildren(DocsTramitesComponent)
    tratamientoDatosComponente: QueryList<DocsTramitesComponent>;

    @Input() lregistroaux: any;

    public mostrarDialogoTratamDatos = false;

    public consultaTratamientoDatos: boolean = false;

    public cpersonaAux: any;

    public cdocumentotareaCDP: number = 14; //Consentimiento datos personales\
    public ctareaCDP = 0;

    public digitalizarDocumentos: boolean = false;
    public cargacomponente: boolean = false;

    datosTratamientoDatos: any = {
        cpersona: '',
        nombre: '',
        identificacion: '',
        ccompania: ''
    };

    public lregistroFirmantesTratamientoDatos: any;
    lfirmantesTratamientoDatos: any[] = [];

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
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
    }

    // Inicia CONSULTA *********************

    consultar() {
        if (this.consultaTratamientoDatos) {
            this.crearDtoConsulta();
            super.consultar();
        }

    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
        consulta.addSubquery('TperTratamientoDatos', 'esconsentimientobiometria', 'esconsentimientobiometria', 'i.pk.cpersona = t.pk.cpersona');
        this.addConsultaPorAlias('PERSONADETALLE', consulta);
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        const cpersonasArray = this.lregistroFirmantesTratamientoDatos.map(registro => registro.cpersona);
        const cpersonasString = cpersonasArray.join(", ");
        this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
    }

    // validaFiltrosConsulta() {
    //   // return super.validaFiltrosConsulta();
    // }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK' && this.consultaTratamientoDatos == true) {
            this.consultaTratamientoDatos = false;
            this.cargacomponente = true;
            this.lfirmantesTratamientoDatos = [...resp.PERSONADETALLE];
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any, dtoext = null) {
        // super.postCommitEntityBean(resp, dtoext);
    }

    /**
     * Detecta los cambios en la lista de registros que se envia desde _firmantes.component.ts.
     */
    ngOnChanges(changes: SimpleChanges) {
        if (changes.lregistroaux && changes.lregistroaux.currentValue) {
            this.cargacomponente = false;
            this.consultarTratamientoDatos(changes.lregistroaux.currentValue);
        }
    }

    /**
     * Metodo para filtrar la lista lregistroFirmantesTratamientoDatos
     * @param registroAuxiliar
     */
    consultarTratamientoDatos(registroAuxiliar: any) {
        this.lregistroFirmantesTratamientoDatos = [];
        if (registroAuxiliar.listaFirmantes && registroAuxiliar.listaFirmantes.length > 0) {
            this.consultaTratamientoDatos = true;
            const unicocpersona = new Map();
            registroAuxiliar.listaFirmantes.forEach(firmante => {
                unicocpersona.set(firmante.cpersona, firmante);
            });
            this.lregistroFirmantesTratamientoDatos = [...unicocpersona.values()];
            this.consultar();
        } else {
            this.lfirmantesTratamientoDatos = [];
            this.consultaTratamientoDatos = false;
        }

    }

    public mostrarDialogoPDatos(reg: any) {
        this.registro = reg;
        this.datosTratamientoDatos = {
            cpersona: reg.pk.cpersona,
            nombre: reg.nombre,
            identificacion: reg.identificacion,
            ccompania: reg.pk.ccompania
        }
        this.cpersonaAux = reg.cpersona;
        this.mostrarDialogoTratamDatos = true;
    }


    public resultadoTratamientoDatos(resultado: any): void {
        if (resultado.respuesta) {
            this.registro.mdatos.esconsentimientobiometria = true;
        }
    }

    /**
     * Verifica si el usuario ha realizado el tratamiento de datos
     * @returns identificacion si no lo ha realizado
     */
    public validarListaTratamientoDatos(): string {
        const registro = this.lfirmantesTratamientoDatos.find(r => this.estaVacio(r.mdatos.esconsentimientobiometria));
        if (registro) {
            return registro.identificacion;
        }
        return "";
    }

    descargarReporteTratamientoDeDatos(reg: any) {
        this.firmtratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
        this.firmtratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;
        this.firmtratdatos.parametros.cpersona = reg.pk.cpersona + '|long';
        this.firmtratdatos.parametros.ccompania = reg.pk.ccompania;
        this.firmtratdatos.generaReporteCore();
    }

    descargarNuevoReporteTratamientoDeDatos(reg: any) {

        this.tratamientoDatosComponente.forEach((itemComponent) => {
            if (reg.pk.cpersona != itemComponent.cpersona) return;

            itemComponent.cpersona = reg.pk.cpersona;
            itemComponent.mcampos.idrelacionado = String(reg.pk.cpersona);

            itemComponent.mcampos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
            itemComponent.mcampos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;

            // Enceramos los parametros
            itemComponent.mcampos.parametros = {};
            itemComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            itemComponent.mcampos.parametros.cpersona = reg.pk.cpersona + '|long';
            itemComponent.mcampos.parametros.ccompania = reg.pk.ccompania;

            //Parametro para no ejecutar firma de documento
            itemComponent.mcampos.firma = 'false';

            //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
            itemComponent.mcampos.parametros.firmaJuridica = true;

            //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
            itemComponent.mcampos.rutas = this.inicializarRutas(reg);

            itemComponent.ejecutarFirma();
        });
    }

    inicializarRutas(reg: any) {
        return {
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(reg.identificacion),
            cpersona: String(reg.pk.cpersona),
        };
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
        const mfiltroparametros = {
            "pk_codigo": "DIGITALIZAR_DOCUMENTOS"
        };
        const consultaDigDocumentos = super.crearConsulta('TgenParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
        this.addConsultaCatalogos('TGENPARAMETROS', consultaDigDocumentos, null, null);

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let ldigdocumentos = resp.TGENPARAMETROS;
        if (ldigdocumentos && ldigdocumentos.length > 0) {
            this.digitalizarDocumentos = ldigdocumentos[0].texto === 'true' ? true : false;
        } else {
            this.digitalizarDocumentos = false;
        }

        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }

}
