import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { NgxSpinnerService } from "ngx-spinner";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { NgForm } from '@angular/forms';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-reportellamada',
  templateUrl: './reportellamada.html',
  standalone: true,
  imports: [SharedModule, JasperModule, DocsTransaccionModule, ChipModule]
})
export class ReporteLlamadaComponent extends BaseComponent implements OnInit, AfterViewInit {
  msgserror: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public ltipos: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date | undefined;
  public maxDate: Date | undefined;
  mostrarDialogoReporte: boolean = false;

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService) {
    super(router, appService, 'ABSTRACT', 'REPORTE_LLAMADAS', false);
  }


  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    // this.spinner.show();
    this.consultarCatalogos();
    this.minDate = new Date();
    this.maxDate = new Date();

  }

  ngAfterViewInit() {
  }



  public postQuery(resp: any) {

    this.lregistros = resp.registro;
  }


  consultarCatalogos(): void {
    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos(
      "SUCURSAL",
      consultaSucursal,
      this.lsucursales,
      super.llenaListaCatalogo,
      "pk.csucursal"
    );
    const mfiltrosMetodo: any = { pk_ccatalogo: 230 };
    const mfiltrosEsp: any = { pk_cdetalle: 'IN (1,14,17,18,19)' };
    const consultaTipo = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk.cdetalle", {}, mfiltrosEsp, mfiltrosMetodo);
    this.addConsultaCatalogos(
      "TIPO",
      consultaTipo,
      this.ltipos,
      super.llenaListaCatalogo,
      "pk.cdetalle"
    );
    this.ejecutarConsultaCatalogos();
  }


  observacionKeyPres(event: KeyboardEvent) {

  }

  grabar(): void {

  }


  consultar() {
    this.fijarFiltrosConsulta()
    this.rqConsulta.CODIGOCONSULTA = 'DATOS_LLAMADAS_NOTIFICACION';
    this.rqConsulta.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.rqConsulta.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.rqConsulta.tipoGestion = "" + parseInt(this.registro.ctipo)
    this.rqConsulta.agencia = "" + this.registro.cagencia
    this.rqConsulta.cUsuarioConsulta = '0';
    this.rqConsulta.tipoReporte = 0;
    super.consultar();

  }

  private fijarFiltrosConsulta() {
    if (this.mcampos.fdesde && this.mcampos.fhasta && this.registro.ctipo) {
      this.mostrarDialogoReporte = true;
    }
  }

  descargarReporte(parametros: any) {
    let nombre_reporte = this.ltipos.filter(t => t.value == this.registro.ctipo)[0].label
    let nombre_sucursal = this.registro.cagencia ? this.lsucursales.filter(t => t.value == this.registro.cagencia)[0].label : "CONSOLIDADO"
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '12/reporte_llamadas_notificacion.jasper';
    this.jasper.nombreArchivo = nombre_reporte + "-" + nombre_sucursal;
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);;
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.tipogestion = this.registro.ctipo;
    this.jasper.parametros.sucursal = this.registro.cagencia;
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();
    this.spinner.show();
    this.jasper.generaReporteCore();
  }



  public postCommit(resp: any) {

  }
  validaInformacion() {

  }
  consultarSiguiente(params?: { baseurl?: string; }): void {

  }

}
