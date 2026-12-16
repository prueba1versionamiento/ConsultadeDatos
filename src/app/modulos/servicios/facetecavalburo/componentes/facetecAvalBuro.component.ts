import { Component, OnInit, AfterViewInit, ViewChild, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { RequestEnrolar, RequestMatch, RequestRegistroCivil, RequestSession, ResponseEnrolar, ResponseMatch, ResponseRegistroCivil, ResponseSession } from '../model/facetecAvalBuro.model';
import { environment } from 'src/environments/environment';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { formatDate } from '@angular/common';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-facetec-aval-buro',
  templateUrl: 'facetecAvalBuro.html',
  standalone: false
})
export class FacetecAvalBuroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasperlogfactec: JasperComponent;


  private api_key_zima_digital

  public lresultados: any[] = [];

  selectedData: any;

  imagenSeleccionada: any;

  tipodedato: any;

  mostrarDocLogs: boolean = false;

  lLogsFacetec: any[];

  public lTipoProceso: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {
    super(router, appService, 'DtoConsultaValidacion', 'LCONSULTAVALIDACION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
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

  consultar() {
    this.lresultados = [];
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.identificacion) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('LLENAR CAMPOS OBLIGATORIOS');
      return;
    }

    let consulta: any = {
      "identificacion": this.estaVacio(this.mcampos.identificacion) ? null : this.mcampos.identificacion,
      "finicio": this.estaVacio(this.mcampos.finicio) ? null : this.fechaToInteger(this.mcampos.finicio),
      "ffin": this.estaVacio(this.mcampos.ffin) ? null : this.fechaToInteger(this.mcampos.ffin),
      "tipoproceso": this.estaVacio(this.mcampos.tipoproceso) ? null : this.mcampos.tipoproceso
    };
    this.ejecutaConsulta(environment.ZIMA_DIGITAL_API + `/consultas-log/proceso-aval-buro`, consulta, true);
  }



  ejecutaConsulta(url: string, consulta: any, loading: boolean) {
    let cabeceraPeticionServApi: any = { "cc": environment.ccanal, "ZIMA-API-KEY": this.api_key_zima_digital };
    this.consultaGenericaService.ejecutarConsultaGenericaPost(url, consulta, loading, cabeceraPeticionServApi).subscribe({
      next: (resp: any) => {
        if (resp.cod != 'OK') {
          return;
        }
        this.postQuery(resp);
      }
      ,
      error: (error: any) => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
      }
    });
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (!this.estaVacio(resp.LCONSULTAVALIDACION)) {

      this.lLogsFacetec = [];
      this.lregistros.forEach(reg => {
        const jsonenviado = JSON.parse(reg.tramaenviado);
        const jsonreceptado = JSON.parse(reg.tramarespuesta);

        const enviado = this.parseJsonSafe(jsonenviado);
        const receptado = this.parseJsonSafe(jsonreceptado);



        // Preparar objetos segun tipo de peticion
        if (reg.ctipopeticion === 0) {
          reg.requestregcivil = enviado as RequestRegistroCivil;
          reg.responseregcivil = receptado as ResponseRegistroCivil;
        }
        if (reg.ctipopeticion === 1) {
          reg.requestsession = enviado as RequestSession;
          reg.responsesession = receptado as ResponseSession;
        }
        if (reg.ctipopeticion === 2) {
          reg.requestenrolar = enviado as RequestEnrolar;
          reg.responseenrolar = receptado as ResponseEnrolar;
        }
        if (reg.ctipopeticion === 3) {
          reg.requestmatch = enviado as RequestMatch;
          reg.responsematch = receptado as ResponseMatch;
        }

        // Limpiar campos originales
        reg.tramaenviada = enviado;
        reg.tramarecibida = receptado;

        reg.comentariosplit = this.convertirtexto(reg.comentario);

        const subArray: any[] = [];
        subArray.push({
          idregistro: reg.pk,
          tramext: reg.tramiteexterno,
          useragent: reg.useragent,
          comentario: reg.comentario
        });

        this.lresultados.push({
          ...reg,
          detallesSubArray: subArray
        });

        let tramaenviadoenroll: any;
        let tramaenviadomatch: any;
        let tresDLivenness: any;
        if (reg.ctipopeticion === 2) {
          tramaenviadoenroll = jsonenviado;
          tresDLivenness = jsonreceptado;
        }
        if (reg.ctipopeticion === 3) {
          tramaenviadomatch = jsonenviado;
        }

        this.lLogsFacetec.push({
          ccanal: reg.ccanal,
          cmodulo: reg.cmodulo,
          comentario: reg.comentario,
          ctipopeticion: reg.ctipopeticion,
          ctransaccion: reg.ctransaccion,
          fejecucion: reg.fejecucion,
          freal: formatDate(reg.freal, 'yyyy-MM-dd HH:mm:ss', 'en-US'),
          identificacion: reg.identificacion,
          idrelacionadocore: reg.idrelacionadocore,
          ip: reg.ip,
          matchlevel: reg.matchlevel,
          origen: reg.origen,
          pk: reg.pk,
          procesado: reg.procesado ? "PROCESADO" : "FALLÓ",
          tiempofacetec: reg.tiempofacetec,
          tipopeticion: reg.tipopeticion,
          tramaenviado: reg.tramaenviado,
          tramarespuesta: reg.tramarespuesta,
          tramiteexterno: reg.tramiteexterno,
          useragent: reg.useragent,
          fotopruebavida: !this.estaVacio(tramaenviadoenroll) ? tramaenviadoenroll.lowQualityAuditTrailImage : null,
          fotoregcivil: !this.estaVacio(tramaenviadomatch) ? tramaenviadomatch.image : null,
          livenness: this.estaVacio(tresDLivenness) ? null : tresDLivenness.faceScanSecurityChecks !== null && tresDLivenness.faceScanSecurityChecks.faceScanLivenessCheckSucceeded ? "PASÓ" : " NO PASÓ",
          csistemaexterno: reg.csistemaexterno,
          dispositivoorigen: reg.dispositivoorigen
        });
        if (this.lregistros.length === this.lLogsFacetec.length) {
          this.mostrarDocLogs = true;
        }
      });
    } else {
      if (!this.estaVacio(resp.msgusu)) {
        this.mostrarMensajeError(resp.msgusu);
        this.mostrarDocLogs = false;
      }
    }
  }

  convertirtexto(comentario: any) {
    let data = "";
    if (!this.estaVacio(comentario)) {
      data = comentario.split('|')[0];
    }
    return data;
  }

  detectImageType(base64: string): string | null {
    const header = base64.substring(0, 10);
    if (header.startsWith("/9j/")) return "data:image/jpeg;base64," + base64;
    if (header.startsWith("iVBORw0KGgo")) return "data:image/png;base64," + base64;
    if (header.startsWith("R0lGOD")) return "data:image/gif;base64," + base64;
    if (header.startsWith("UklGR")) return "data:image/webp;base64," + base64;

    return null;
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }


  grabar(): void {

  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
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
      this.mcampos.cpreaprobacion = null;

      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.npersona = reg.registro.nombre;
    }
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltroparametros = {
      "pk_codigo": "API-KEY-ZIMA-DIGITAL"
    };
    const consultaParametros = super.crearConsulta('TcarParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TCARPARAMETROS', consultaParametros, null, null);

    const mfiltroProceso: any = { pk_ccatalogo: 9489 };
    const consMeses = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltroProceso);
    consMeses.cantidad = 50;
    this.addConsultaCatalogos('TIPOPROCESO', consMeses, this.lTipoProceso, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      if (!this.estaVacio('TCARPARAMETROS')) {
        this.api_key_zima_digital = resp.TCARPARAMETROS[0].texto;
      }
      if (resp.TIPOPROCESO) {
        this.cargarTipoProceso(resp.TIPOPROCESO);
      }
    }
  }

  cargarTipoProceso(data: any) {
    if (data != null) {
      this.lTipoProceso = data.map(item => ({
        label: item.nombre,
        value: item.pk.cdetalle
      }));
    }
  }

  openDialog(registro: any) {
    this.tipodedato = "reg";
    setTimeout(() => {
      this.selectedData = registro;
      this.mostrarDialogoGenerico = true;
    }, 100);

  }

  private parseJsonSafe(registro: any): any {
    let data;
    if (typeof registro === 'string') {
      try {
        data = JSON.parse(registro);
      } catch (e) {
        console.log('Error convertir json', e);
        data = registro;
      }
    } else {
      data = registro;
    }

    return data;
  }

  openImageDialog(url: string) {
    this.tipodedato = "img";
    setTimeout(() => {
      this.imagenSeleccionada = url;
      this.mostrarDialogoGenerico = true;
    }, 100);
  }

  public descargarReporte(): void {
    if (this.estaVacio(this.mcampos.identificacion)) {
      this.mostrarMensajeError("CONSULTAR PARA GENERAR EL REPORTE DE LOGS");
      return;
    }
    //this.docsportransaccion = null;
    this.jasperlogfactec.encerar();
    this.jasperlogfactec.nombreReporteJasper = '7/logsfacetec.jasper';
    this.jasperlogfactec.nombreArchivo = 'LOGS_TRANSACCIONAL_' + this.mcampos.identificacion;
    //Agregar parametros
    this.jasperlogfactec.agregarparametrosgenerales();
    this.jasperlogfactec.agregarParametrosCore();
    this.jasperlogfactec.parametros.identificacion = this.mcampos.identificacion;
    this.jasperlogfactec.parametros.uuid = "";
    this.jasperlogfactec.parametros.ldsourcedetail = this.lLogsFacetec;
    this.jasperlogfactec.generaReporteCore();
  }

}
