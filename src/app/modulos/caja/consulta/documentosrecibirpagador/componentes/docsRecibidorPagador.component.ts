import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SelectItem } from 'primeng/api';
import { LovDocsRecibidorPagadorComponent } from '@cima/modulos/caja/lov/lovdocumentosrecibidorpagador/componentes/lov.docsRecibidorPagador.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
  selector: 'app-docs-recibidor-pagador',
  templateUrl: 'docsRecibidorPagador.html',
  standalone: true,
  imports: [FileUploadModule, SharedModule, DocsTransaccionModule, LovDocsRecibidorPagadorComponent],
})
export class DocsRecibidorPagadorComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovDocsRecibidorPagadorComponent, { static: false })
  lovDocRecibidorPagador: LovDocsRecibidorPagadorComponent

  public lReportesTransacciones: SelectItem[] = [{ label: '...', value: null }];
  public rolUsuario: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocTipoRegistro', 'DOCSRECIBIDORPAGADOR', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarReporteTransaccion();
    this.componentedocs = this.docsportransaccion;
  }

  ngAfterViewInit() {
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
    super.consultar();
  }


  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.grabar();
  }

  public postCommit(resp: any) {
    // super.postCommitEntityBean(resp);
  }

  llenarReporteTransaccion() {
    this.lReportesTransacciones = [];
    this.lReportesTransacciones.push({ label: '...', value: null });
    this.lReportesTransacciones.push({ label: '4-620. Reporte apertura de caja usuario', value: 95 });
    this.lReportesTransacciones.push({ label: '4-621. Reporte de incremento de efectivo usuario', value: 96 });
    this.lReportesTransacciones.push({ label: '4-622. Reporte de disminución de efectivo usuario', value: 98 });
    this.lReportesTransacciones.push({ label: '4-902. Carga de reportes de servicios a repositorio', value: 110 });
    this.lReportesTransacciones.push({ label: '4-53. Cierre de caja usuario', value: 100 });
  }

  /**Muestra lov de operaciones */
  mostrarLovDocsRecibidorPagador(): void {
    this.lovDocRecibidorPagador.showDialogPersona();
  }

  fijarLovDocsRecibidorPagador(reg: any): void {
    if (reg.registro !== undefined) {
      this.consultaDocumentos(reg.registro.idrelacionado);
    }
  }

  public cambiarTransaccion() {
    const resultado = this.lReportesTransacciones.find(e => {
      return e.value === this.mcampos.tiporeporte;
    });
    this.lovDocRecibidorPagador.secuenciaParam = resultado.value;
  }

  private consultaDocumentos(codigo) {
    if (this.lovDocRecibidorPagador.secuenciaParam == 95) {
      this.componentedocs.cmodulodocs = 4;
      this.componentedocs.ctransacciondocs = 620;
    }
    if (this.lovDocRecibidorPagador.secuenciaParam == 96) {
      this.componentedocs.cmodulodocs = 4;
      this.componentedocs.ctransacciondocs = 621;
    }
    if (this.lovDocRecibidorPagador.secuenciaParam == 98) {
      this.componentedocs.cmodulodocs = 4;
      this.componentedocs.ctransacciondocs = 622;
    }
    if (this.lovDocRecibidorPagador.secuenciaParam == 110) {
      this.componentedocs.cmodulodocs = 4;
      this.componentedocs.ctransacciondocs = 902;
    }
    if (this.lovDocRecibidorPagador.secuenciaParam == 100) {
      this.componentedocs.cmodulodocs = 4;
      this.componentedocs.ctransacciondocs = 53;
    }
    this.componentedocs.valoridrelacionado = codigo;
    this.componentedocs.consultarDocumentos();
  }


}
